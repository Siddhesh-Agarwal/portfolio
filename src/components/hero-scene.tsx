import { useEffect, useRef, useState } from "react";

import heroSvg from "@/assets/hero.svg?raw";

const SERVER_COUNT = 4;
const INITIAL_SERVERS = [true, true, false, true];
const BASE_POWER = 120;
const SERVER_POWER = 82;
const BASE_TEMP = 24;
const SERVER_TEMP = 4.6;

function serverLabel(index: number, online: boolean) {
  return `Server ${index + 1}, ${online ? "online" : "offline"}. Click or press ${index + 1} to toggle.`;
}

export default function HeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const poweredRef = useRef(true);
  const serversRef = useRef<boolean[]>(INITIAL_SERVERS);
  const [powered, setPowered] = useState(true);
  const [servers, setServers] = useState<boolean[]>(INITIAL_SERVERS);
  const [announce, setAnnounce] = useState("Desk computer is on. Three of four servers are running.");

  const running = servers.filter(Boolean).length;
  const watts = BASE_POWER + running * SERVER_POWER;
  const celsius = Math.round(BASE_TEMP + running * SERVER_TEMP);

  useEffect(() => {
    poweredRef.current = powered;
  }, [powered]);

  useEffect(() => {
    serversRef.current = servers;
  }, [servers]);

  // Keep the illustration as the source of truth, but inline it so its SVG
  // hooks can receive pointer and keyboard events.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const parsed = new DOMParser().parseFromString(heroSvg, "image/svg+xml");
    if (parsed.querySelector("parsererror")) return;

    host.replaceChildren(document.importNode(parsed.documentElement, true));

    const svg = host.querySelector("svg");
    if (!svg) return;

    svgRef.current = svg;
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("role", "group");
    svg.setAttribute("focusable", "true");

    const flashTimers = new WeakMap<Element, number>();

    const flash = (element: Element | null | undefined) => {
      if (!element) return;

      element.classList.add("is-pressed");
      const previous = flashTimers.get(element);
      if (previous) window.clearTimeout(previous);

      const timer = window.setTimeout(() => {
        element.classList.remove("is-pressed");
        flashTimers.delete(element);
      }, 220);

      flashTimers.set(element, timer);
    };

    const flashNumberKey = (key: string) => {
      flash(svg.querySelector(`[data-key="${key}"]`));
    };

    const togglePower = () => {
      const next = !poweredRef.current;
      poweredRef.current = next;
      setPowered(next);
      setAnnounce(next ? "Desk computer on." : `Desk computer off. Press 1 to ${SERVER_COUNT} to work with the servers.`);
    };

    const toggleServer = (index: number) => {
      const previous = serversRef.current;
      const wasOnline = previous[index];
      const next = previous.map((online, position) => (position === index ? !online : online));
      serversRef.current = next;
      setServers(next);

      const name = `Server ${index + 1}`;
      const onlineCount = next.filter(Boolean).length;
      const nextWatts = BASE_POWER + onlineCount * SERVER_POWER;
      const nextCelsius = Math.round(BASE_TEMP + onlineCount * SERVER_TEMP);
      setAnnounce(
        `${name} ${wasOnline ? "off" : "on"}. ${onlineCount} of ${SERVER_COUNT} servers running. ${nextWatts} watts, ${nextCelsius} degrees.`,
      );
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;

      const key = event.target.closest("[data-key], [data-action]");
      if (key) {
        flash(key);
        return;
      }

      const server = event.target.closest("[data-server]");
      if (server) {
        const index = Number(server.getAttribute("data-server"));
        if (Number.isInteger(index)) toggleServer(index);
        return;
      }

      if (event.target.closest("[data-hero-power]")) togglePower();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const focusedServer = event.target.closest("[data-server]");
      if (focusedServer && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        const index = Number(focusedServer.getAttribute("data-server"));
        if (Number.isInteger(index)) toggleServer(index);
        return;
      }

      if (event.target.closest("[data-hero-power]") && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        togglePower();
        return;
      }

      const serverNumber = Number(event.key);
      if (serverNumber >= 1 && serverNumber <= SERVER_COUNT) {
        event.preventDefault();
        if (!event.repeat) {
          toggleServer(serverNumber - 1);
          flashNumberKey(event.key);
        }
      }
    };

    const onPointerDown = () => {
      svg.focus({ preventScroll: true });
    };

    svg.addEventListener("click", onClick);
    svg.addEventListener("keydown", onKeyDown);
    svg.addEventListener("pointerdown", onPointerDown);

    return () => {
      svg.removeEventListener("click", onClick);
      svg.removeEventListener("keydown", onKeyDown);
      svg.removeEventListener("pointerdown", onPointerDown);
      svgRef.current = null;
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    svg.classList.toggle("is-off", !powered);
    for (const monitor of svg.querySelectorAll("[data-hero-power]")) {
      monitor.setAttribute("aria-pressed", String(powered));
    }
  }, [powered]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    servers.forEach((online, index) => {
      const server = svg.querySelector(`[data-server="${index}"]`);
      if (!server) return;

      server.classList.toggle("is-on", online);
      server.setAttribute("aria-pressed", String(online));
      server.setAttribute("aria-label", serverLabel(index, online));

      const title = server.querySelector("title");
      if (title) title.textContent = `Server ${index + 1} — ${online ? "online" : "offline"}`;
    });

    for (const traffic of svg.querySelectorAll("[data-traffic]")) {
      const index = Number(traffic.getAttribute("data-traffic"));
      traffic.classList.toggle("is-on", Boolean(servers[index]));
    }

    svg.querySelector(".hero-switch")?.classList.toggle("is-busy", running > 2);

    const switchCount = svg.querySelector("#hero-switch-count");
    if (switchCount) switchCount.textContent = `${running} LINK${running === 1 ? "" : "S"}`;

    const powerValue = svg.querySelector("#hero-power-value");
    if (powerValue) powerValue.textContent = `${watts} W`;

    const tempValue = svg.querySelector("#hero-temp-value");
    if (tempValue) tempValue.textContent = `${celsius} C`;

    const serverCount = svg.querySelector("#hero-server-count");
    if (serverCount) serverCount.textContent = `${running} / ${SERVER_COUNT} up`;
  }, [servers, running, watts, celsius]);

  return (
    <div className="hero-scene-frame">
      <div ref={hostRef} className="aspect-1200/860 select-none [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </output>
      <p className="sr-only">
        Interactive illustration. Click the monitor to power the computer on or off, click the keyboard keys for light
        feedback, or press 1 through 4 to toggle the rack servers.
      </p>
    </div>
  );
}
