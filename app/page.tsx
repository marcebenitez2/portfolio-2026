import { profile } from "@/lib/cv";
import type { ThemeName } from "@/lib/palette";
import { Career } from "./_components/career";
import { Contact } from "./_components/contact";
import { Hero } from "./_components/hero";
import { Lens } from "./_components/lens";
import { Menu } from "./_components/menu";
import { Profile } from "./_components/profile";
import { Projects } from "./_components/projects";
import { Skills } from "./_components/skills";
import { Stage } from "./_components/stage";

const sections: { id: string; label: string; theme: ThemeName }[] = [
  { id: "perfil", label: "Perfil", theme: "citron" },
  { id: "experiencia", label: "Experiencia", theme: "indigo" },
  { id: "proyectos", label: "Proyectos", theme: "paper" },
  { id: "habilidades", label: "Habilidades", theme: "night" },
  { id: "contacto", label: "Contacto", theme: "sun" },
];

export default function Home() {
  return (
    <>
      <Stage />
      <Menu sections={sections} name={profile.name} cvPath={profile.cvPath} />
      <main>
        <Hero />
        <Profile />
        <Career />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Lens />
    </>
  );
}
