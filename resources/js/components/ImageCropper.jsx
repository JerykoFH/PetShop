import React, { useState, useRef, useEffect } from 'react';

export default function ImageCropper({ imageSrc, onCancel, onCropComplete }) {
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });

    const containerRef = useRef(null);
    const imageRef = useRef(null);

    // Initial centering
    useEffect(() => {
        if (imageRef.current && containerRef.current) {
            // Logic can be added here if needed to center specifically
        }
    }, [imageSrc]);

    const handlePointerDown = (e) => {
        setIsDragging(true);
        setStartPos({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    };

    const handlePointerMove = (e) => {
        if (!isDragging) return;
        setOffset({
            x: e.clientX - startPos.x,
            y: e.clientY - startPos.y
        });
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    const handleCrop = () => {
        const canvas = document.createElement('canvas');
        const size = 300; // Final resolution
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Draw background white just in case
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);

        // Logic to draw visible portion
        // The container is 256px (size-64 in tailwind is 16rem = 256px)
        // Ratio logic:
        const containerSize = 256;
        const img = imageRef.current;

        // displayed width/height
        const displayedW = img.naturalWidth * scale;
        const displayedH = img.naturalHeight * scale;

        // The center of the container is (containerSize/2, containerSize/2)
        // The image top-left is at (offset.x, offset.y) relative to container center usually? 
        // No, in CSS transform translate, it's relative to element origin.
        // Let's assume we center the image first using flex, then apply translate.
        // Simplified approach: rely on the visual offset.

        // We need to map the "visual" pixels to "natural" pixels.
        // Visual crop rect relative to image:
        // Crop X (visual) = (Image Visual Left - Container Left) * -1
        // Actually, easier:
        // Draw image onto canvas with transforms.

        // To center the "captured" view:
        // We translate the context to center, apply scale/translate, draw image centered.

        const scaleFactor = size / containerSize; // Multiplier to get high res

        ctx.scale(scaleFactor, scaleFactor);
        ctx.translate(containerSize / 2, containerSize / 2); // Move origin to center
        ctx.translate(offset.x, offset.y);
        ctx.scale(scale, scale);
        // Draw image centered at origin
        ctx.translate(-img.naturalWidth / 2, -img.naturalHeight / 2);

        ctx.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
            onCropComplete(blob);
        }, 'image/jpeg', 0.9);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-[#233626] w-full max-w-md rounded-[2rem] p-6 shadow-2xl overflow-hidden flex flex-col items-center">
                <h3 className="text-xl font-bold mb-4 dark:text-white">Sesuaikan Foto</h3>

                <div
                    className="relative size-64 rounded-full overflow-hidden border-4 border-[#66C275] shadow-inner bg-gray-100 cursor-move touch-none"
                    ref={containerRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                >
                    <div className="w-full h-full flex items-center justify-center">
                        <img
                            ref={imageRef}
                            src={imageSrc}
                            alt="Crop Preview"
                            className="max-w-none select-none pointer-events-none"
                            style={{
                                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                            }}
                            draggable={false}
                        />
                    </div>
                    {/* Overlay Grid (Optional) */}
                    <div className="absolute inset-0 pointer-events-none opacity-30">
                        <div className="w-full h-full border border-white/50 rounded-full"></div>
                    </div>
                </div>

                <div className="w-full mt-6 space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="material-symbols-outlined text-gray-500">remove_circle</span>
                        <input
                            type="range"
                            min="0.5"
                            max="3"
                            step="0.01"
                            value={scale}
                            onChange={(e) => setScale(parseFloat(e.target.value))}
                            className="flex-grow h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#66C275]"
                        />
                        <span className="material-symbols-outlined text-gray-500">add_circle</span>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onCancel}
                            className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            onClick={handleCrop}
                            className="flex-1 py-3 rounded-xl font-bold text-[#1B2E20] bg-[#66C275] hover:brightness-110 shadow-lg shadow-green-500/30 transition-all"
                        >
                            Simpan Foto
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
