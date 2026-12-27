import Image from "next/image";
import { Container, Heading } from "@/components/system/primitives";
import { getCopy } from "@/i18n/server";

/*
  Über uns, the team (2026-12-28, in place of the mission's three goals): six people from different parts of the
  company, each a glass card with a portrait, name and role. Static, no arrival effects. Three across on desktop, two
  on tablets and phones.
*/
export async function UberTeam() {
  const { UU_TEAM } = (await getCopy()).uberUns;
  return (
    <section id="team" className="relative py-16 md:py-24">
      <Container>
        <div className="mx-auto max-w-[760px] text-center">
          <Heading title={UU_TEAM.title} accent={UU_TEAM.accent} className="mx-auto" />
          <p className="t-lead mx-auto mt-5 max-w-[620px]">{UU_TEAM.lead}</p>
        </div>
        <ul role="list" className="mx-auto mt-12 grid max-w-[1080px] grid-cols-2 gap-3 sm:gap-5 md:mt-14 lg:grid-cols-3 lg:gap-6">
          {UU_TEAM.members.map((member) => (
            <li key={member.name} className="uu-team-card">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] md:rounded-[20px]">
                <Image
                  src={member.img}
                  alt={`${member.name}, ${member.role}`}
                  fill
                  quality={95}
                  sizes="(min-width: 1024px) 340px, 46vw"
                  className="object-cover object-[50%_25%]"
                />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgb(4_12_30/0.7),rgb(4_12_30/0))]" />
              </div>
              <div className="px-1.5 pt-4 pb-1 md:px-2 md:pt-5">
                <h3 className="text-[16px] leading-tight font-medium tracking-[-0.01em] text-white md:text-[20px]">{member.name}</h3>
                <p className="mt-1.5 text-[13px] leading-snug text-sky md:text-[15px]">{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
