import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function SongDetailsLoading({ width }: { width: number }) {
  return (
    <section
      className="rounded-md bg-background-light w-70 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb [&::-webkit-scrollbar-thumb]:rounded-full"
      style={{ width }}
    >
      <div className="m-4 aspect-square relative">
        <Skeleton
          className="mb-4 pt-1 min-w-36"
          height={20}
          width="50%"
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
        <Skeleton
          className="mb-4 pt-1 aspect-square"
          width="100%"
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
        <Skeleton
          className="mt-1 mb-2 min-w-36"
          height={16}
          width="50%"
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
        <Skeleton
          className="mb-4 min-w-36"
          height={16}
          width="50%"
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
      </div>
      <div className="w-full p-4">
        <Skeleton
          width="100%"
          height={200}
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
      </div>
      <div className="w-full p-4">
        <Skeleton
          width="100%"
          height={400}
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
      </div>
      <div className="w-full p-4">
        <Skeleton
          width="100%"
          height={75}
          baseColor="var(--background-lighter)"
          highlightColor="var(--background-light)"
          borderRadius={12}
        />
      </div>
    </section>
  );
}
