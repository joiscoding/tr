import { Nav } from "@/components/Nav";
import { RaceClient } from "./RaceClient";

export default function RacePage() {
  return (
    <>
      <Nav />
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 py-10">
        <RaceClient />
      </div>
    </>
  );
}
