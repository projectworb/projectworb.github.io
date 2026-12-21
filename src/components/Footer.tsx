import { WorbLogo } from './WorbLogo';
import {
  DEVIANTART_URL,
  DISCORD_INVITE_URL,
  getRoutePath,
  handleSpaClick,
  INSTAGRAM_URL,
  PATREON_URL,
  RouteId,
  YOUTUBE_URL,
} from '../data/worbData';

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
              <strong className="text-white">Project WoRB</strong> is the organisation behind the{' '}
              <strong className="text-white">WoRB</strong> brand and the World of Rohan Baldua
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
              Official Channels:{' '}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                Instagram
              </a>
              {' · '}
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                Discord
              </a>
              {' · '}
              <a
                href={PATREON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                Patreon
              </a>
              {' · '}
              <a
                href={DEVIANTART_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                DeviantArt
              </a>
              {' · '}
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#dce6ff] underline underline-offset-2"
              >
                YouTube
              </a>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-lg">
          <a
            href={getRoutePath('projects')}
            onClick={(e) => handleSpaClick(e, 'projects', onNavigate)}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Projects
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href={getRoutePath('gallery')}
            onClick={(e) => handleSpaClick(e, 'gallery', onNavigate)}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            WoRB Gallery
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href={getRoutePath('donate')}
            onClick={(e) => handleSpaClick(e, 'donate', onNavigate)}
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
            href={getRoutePath('contact')}
            onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Contact
          </a>
          <span className="text-[#3868d6]" aria-hidden="true">·</span>
          <a
            href={getRoutePath('privacy')}
            onClick={(e) => handleSpaClick(e, 'privacy', onNavigate)}
            className="text-[#a9c7ff] hover:text-white no-underline whitespace-nowrap"
          >
            Privacy Policy
          </a>
        </div>
      </div>

      <div className="border-t border-[#3868d6]/40 bg-[#020922] py-3.5 text-[0.84rem] text-[#a9c7ff]">
        <div className="max-w-[1140px] mx-auto px-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
          <p className="m-0">
            &copy; {currentYear}{' '}
            <strong className="font-normal text-white">Rohan Baldua</strong>, Project WoRB &amp;
            WoRB
          </p>
          <p className="m-0 text-[#a9c7ff]/85 flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href={getRoutePath('privacy')}
              onClick={(e) => handleSpaClick(e, 'privacy', onNavigate)}
              className="text-[#dce6ff] hover:text-white underline underline-offset-2"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">&middot;</span>
            <span>Created by Rohan Baldua</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
