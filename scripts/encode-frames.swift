// Turns the frames from record-jsonport.mjs into an H.264 video, using macOS's encoder.
import AVFoundation
import ImageIO

let arguments = CommandLine.arguments
let (folder, shape, bitRate) = (arguments[1], arguments[2], Int(arguments[3])!)

// Each line is "<file> <start time>", and the last is "end <time>".
var frames = try String(contentsOfFile: "\(folder)/\(shape).txt", encoding: .utf8)
    .split(separator: "\n").map { $0.split(separator: " ").map(String.init) }
let end = Double(frames.removeLast()[1])!
// Repeat the last frame, or the video would stop as soon as it appears.
frames.append([frames.last![0], String(end - 0.034)])

func image(_ file: String) -> CGImage {
    let url = URL(fileURLWithPath: "\(folder)/\(file)") as CFURL
    return CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(url, nil)!, 0, nil)!
}
func time(_ seconds: Double) -> CMTime { CMTime(value: Int64((seconds * 600).rounded()), timescale: 600) }

let first = image(frames[0][0])
let (width, height) = (first.width, first.height)
let output = URL(fileURLWithPath: "\(folder)/\(shape).mp4")
try? FileManager.default.removeItem(at: output)

let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: bitRate,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalDurationKey: 4,
        AVVideoExpectedSourceFrameRateKey: 30,
    ],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

for frame in frames {
    autoreleasepool {
        while !input.isReadyForMoreMediaData { usleep(2000) }
        var buffer: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
        CVPixelBufferLockBaseAddress(buffer!, [])
        CGContext(
            data: CVPixelBufferGetBaseAddress(buffer!), width: width, height: height, bitsPerComponent: 8,
            bytesPerRow: CVPixelBufferGetBytesPerRow(buffer!), space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
        )!.draw(image(frame[0]), in: CGRect(x: 0, y: 0, width: width, height: height))
        CVPixelBufferUnlockBaseAddress(buffer!, [])
        guard adaptor.append(buffer!, withPresentationTime: time(Double(frame[1])!)) else {
            fatalError("\(String(describing: writer.error))")
        }
    }
}
input.markAsFinished()
writer.endSession(atSourceTime: time(end))
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError("\(String(describing: writer.error))") }
print(output.path, "\(width)x\(height)", "\(end)s")
