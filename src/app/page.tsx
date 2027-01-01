import { Cursor } from "@/components/Cursor";
import { Nav } from "@/components/Nav";
import { Smooth } from "@/components/Smooth";
import { Contact } from "@/sections/Contact";
import { Dials } from "@/sections/Dials";
import { Making } from "@/sections/Making";
import { Materials } from "@/sections/Materials";
import { Morning } from "@/sections/Morning";
import { Place } from "@/sections/Place";
import { Questions } from "@/sections/Questions";
import { Watch } from "@/sections/Watch";

export default function Home() {
  return (
    <>
      <a className="skip" href="#dials">Skip to the dials</a>
      <i className="probe" aria-hidden="true" />
      <Smooth />
      <Nav />
      <main>
        <Morning />
        <Place />
        <Dials />
        <Making />
        <Materials />
        <Watch />
        <Questions />
        <Contact />
      </main>
      <Cursor />
    </>
  );
}
