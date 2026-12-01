import { WorbLogo } from './WorbLogo';
import { PATREON_URL, RouteId } from '../data/worbData';

interface FooterProps {
  onNavigate: (route: RouteId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-white bg-[#041138] text-[0.95rem]">
      <div className="max-w-[1140px] mx-auto px-5 py-9 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5 max-w-3xl">
          <WorbLogo className="w-[46px] h-[60px] shrink-0 block" label="Project WoRB" />
          <div className="space-y-1.5">
            <p className="text-[#a9c7ff] m-0">
              <strong className="text-white">Project WoRB</strong> is the home of the World of Rohan Baldua
              Cartoon Universe (WoRB-CU)—transforming a solo creative endeavor into a collaborative,
              community-driven enterprise.
            </p>
            <p className="text-[#a9c7ff] m-0">
              Direct to The Master Himself:{' '}
              <a
                href="mailto:rohan.baldua2@gmail.com"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                rohan.baldua2@gmail.com
              </a>
              {' · '}
              Project WoRB:{' '}
              <a
                href="mailto:project.worb@gmail.com"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                project.worb@gmail.com
              </a>
            </p>
            <p className="text-[#a9c7ff] m-0">
              Headings are set in Amaranth (Regular) and body text in ABeeZee, both under the SIL Open
              Font License 1.1.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-lg">
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('projects');
            }}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Projects
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('gallery');
            }}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            WoRB Gallery
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href="#donate"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('donate');
            }}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Donate to WoRB
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href={PATREON_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Patreon
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Contact
          </a>
        </div>
      </div>

      <div className="border-t border-[#3868d6]/40 bg-[#020922] py-3.5 text-[0.84rem] text-[#a9c7ff]">
        <div className="max-w-[1140px] mx-auto px-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
          <p className="m-0">
            &copy; {currentYear}{' '}
            <strong className="font-normal text-white">Rohan Baldua</strong> &middot; Project WoRB
            &amp; World of Rohan Baldua Cartoon Universe (WoRB-CU). All rights reserved.
          </p>
          <p className="m-0 text-[#a9c7ff]/85">
            Created by Rohan Baldua
          </p>
        </div>
      </div>
    </footer>
  );
}
