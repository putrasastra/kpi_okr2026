import Image from "next/image";

interface LoadingWithImageProps {
  imageSrc: string;
  alt?: string;
  message?: string;
}

export default function LoadingWithImage({
  imageSrc,
  alt = "Loading...",
  message = "Loading...",
}: LoadingWithImageProps) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center py-10">
      <div className="animate-spin-slow mb-4 rounded-full bg-white p-4 shadow-lg">
        <Image src={imageSrc} alt={alt} width={80} height={80} />
      </div>
      <span className="animate-pulse text-lg font-semibold text-gray-700 dark:text-gray-200">
        {message}
      </span>
    </div>
  );
}

// Add this to your global CSS or Tailwind config:
// .animate-spin-slow { animation: spin 2s linear infinite; }
// @keyframes spin { 100% { transform: rotate(360deg); } }
