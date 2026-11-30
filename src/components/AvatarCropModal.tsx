import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';

interface AvatarCropModalProps {
  imageSrc: string | null;
  onClose: () => void;
  onSave: (croppedDataUrl: string) => void;
}

async function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<string> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => {
    image.onload = resolve;
  });

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      256,
      256
    );
  }
  return canvas.toDataURL('image/webp', 0.9);
}

export default function AvatarCropModal({ imageSrc, onClose, onSave }: AvatarCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const handleConfirm = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    const result = await getCroppedImg(imageSrc, croppedAreaPixels);
    onSave(result);
    onClose();
  };

  return (
    <Modal isOpen={Boolean(imageSrc)} onClose={onClose} title="Герб героя: обрізання портрета">
      <div className="relative h-72 w-full overflow-hidden rounded-xl bg-stone-950">
        {imageSrc && (
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)}
          />
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs font-semibold">Масштаб:</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-amber-600"
        />
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Скасувати
        </Button>
        <Button onClick={handleConfirm}>Зберегти герб</Button>
      </div>
    </Modal>
  );
}