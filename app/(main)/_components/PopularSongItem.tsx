import Image from "next/image";

export default function PopularSongItem() {
  return (
    <div className="flex justify-between items-center hover:bg-background-lighter px-4 py-2 rounded-md cursor-pointer transition-colors duration-150">
      <p className="w-6">1</p>
      <div className="flex gap-5 flex-2">
        <Image
          className="rounded-md w-10 aspect-square object-fit"
          src="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
          alt="Song Cover Picture"
          width={500}
          height={500}
        />
        <div className="flex flex-col items-start justify-center">
          <h2 className="text-sm">Resting Power</h2>
          <p className="text-xs opacity-50">Mori Calliope</p>
        </div>
      </div>
      <p className="flex-1 text-sm opacity-75">4,000,000</p>
      <p className="w-15 text-sm opacity-75">3:56</p>
    </div>
  );
}
