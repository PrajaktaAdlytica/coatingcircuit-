// From the website root on macOS: swift motion/Render.swift [--proof]
import Foundation
import MetalKit
import AVFoundation
import AppKit

let proof = CommandLine.arguments.contains("--proof")
let width = proof ? 720 : 1620
let height = width * 2 / 3
let fps: Int32 = 60
let duration = 4.2
let output = URL(fileURLWithPath: "public/media")
guard let device = MTLCreateSystemDefaultDevice(), let queue = device.makeCommandQueue() else {
    fatalError("Metal is required for the offline render")
}
let shader = try String(contentsOfFile: "motion/Mirror.metal", encoding: .utf8)
let library = try device.makeLibrary(source: shader, options: nil)
let pipeline = try device.makeComputePipelineState(function: library.makeFunction(name: "render")!)
let photo = NSImage(contentsOf: output.appendingPathComponent("hero.webp"))!
let factory = try MTKTextureLoader(device: device).newTexture(
    cgImage: photo.cgImage(forProposedRect: nil, context: nil, hints: nil)!,
    options: [.SRGB: false, .generateMipmaps: true, .origin: MTKTextureLoader.Origin.topLeft]
)
let format = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .bgra8Unorm, width: width, height: height, mipmapped: false)
format.usage = [.shaderWrite]
format.storageMode = .shared
let image = device.makeTexture(descriptor: format)!
let region = MTLRegionMake2D(0, 0, width, height)

func render(_ time: Float) {
    var seconds = time
    let buffer = queue.makeCommandBuffer()!
    let encoder = buffer.makeComputeCommandEncoder()!
    encoder.setComputePipelineState(pipeline)
    encoder.setTexture(factory, index: 0)
    encoder.setTexture(image, index: 1)
    encoder.setBytes(&seconds, length: MemoryLayout<Float>.size, index: 0)
    encoder.dispatchThreads(MTLSize(width: width, height: height, depth: 1),
                            threadsPerThreadgroup: MTLSize(width: 16, height: 8, depth: 1))
    encoder.endEncoding()
    buffer.commit()
    buffer.waitUntilCompleted()
    if let error = buffer.error { fatalError(error.localizedDescription) }
}

func saveStill(_ url: URL) throws {
    let context = CGContext(data:nil, width:width, height:height, bitsPerComponent:8,
        bytesPerRow:width*4, space:CGColorSpace(name:CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    image.getBytes(context.data!, bytesPerRow:width*4, from:region, mipmapLevel:0)
    let frame = NSBitmapImageRep(cgImage: context.makeImage()!)
    try frame.representation(using:.jpeg, properties:[.compressionFactor:0.93])!.write(to:url)
}

if proof {
    try FileManager.default.createDirectory(atPath: "../liquid-check", withIntermediateDirectories: true)
    for (i, t) in [0, 0.68, 0.96, 1.05, 1.2, 1.45, 1.76, 2.08, 2.40, 2.7, 3.05, 3.5, 4.16].enumerated() {
        render(Float(t))
        try saveStill(URL(fileURLWithPath: "../liquid-check/\(i).jpg"))
    }
    exit(0)
}

let url = output.appendingPathComponent("liquid-mirror.mp4")
let temp = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".mp4")
let writer = try AVAssetWriter(outputURL: temp, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType:.video, outputSettings:[
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 5_600_000,
        AVVideoMaxKeyFrameIntervalKey: 60, AVVideoExpectedSourceFrameRateKey: fps,
        AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel]
])
let adapter = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes:[
    kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String:width, kCVPixelBufferHeightKey as String:height
])
writer.add(input)
guard writer.startWriting() else { fatalError(writer.error!.localizedDescription) }
writer.startSession(atSourceTime:.zero)
for index in 0..<Int(duration * Double(fps)) {
    try autoreleasepool {
        while !input.isReadyForMoreMediaData {
            if writer.status == .failed { throw writer.error! }
            Thread.sleep(forTimeInterval:0.002)
        }
        render(Float(index)/Float(fps))
        if index == 0 { try saveStill(output.appendingPathComponent("liquid-mirror.jpg")) }
        var target:CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adapter.pixelBufferPool!, &target)
        guard let target else { throw CocoaError(.fileWriteUnknown) }
        CVPixelBufferLockBaseAddress(target, [])
        image.getBytes(CVPixelBufferGetBaseAddress(target)!, bytesPerRow:CVPixelBufferGetBytesPerRow(target), from:region, mipmapLevel:0)
        CVPixelBufferUnlockBaseAddress(target, [])
        guard adapter.append(target, withPresentationTime:CMTime(value:Int64(index), timescale:fps)) else {
            throw writer.error!
        }
    }
}
input.markAsFinished()
let done = DispatchSemaphore(value:0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError(writer.error!.localizedDescription) }
if FileManager.default.fileExists(atPath:url.path) {
    _ = try FileManager.default.replaceItemAt(url, withItemAt:temp)
} else {
    try FileManager.default.moveItem(at:temp, to:url)
}
print("Rendered \(width) × \(height) at \(fps) fps")
