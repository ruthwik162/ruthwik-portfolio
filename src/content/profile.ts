export interface ProfileData {
  name: string;
  shortName: string;
  role: string;
  tagline: string;
  manifesto: string;
  punchline: string;
  creed: string;
  location: string;
  coordinates: string;
  year: string;
  availability: string;
  email: string;
  whatsapp: string;
  socials: {
    github: string;
    linkedin: string;
    instagram: string;
    twitter: string;
  };
  metrics: {
    label: string;
    value: string;
    note: string;
  }[];
}

export const PROFILE_DATA: ProfileData = {
  name: "M. Nagaruthwik",
  shortName: "Ruthwik",
  role: "Motion Web Designer & Full Stack Developer",
  tagline: "Beyond the pixels: crafting digital spaces with visceral physics and rock-solid systems.",
  manifesto: "Design isn't just decoration. It should fit the space that you felt presented and win attention fast.",
  punchline: "Sollu Cheppadaniki Kadhu, Sollution Ivvadaniki Vacha Bro.",
  creed: "Same person in Figma. Same person in the terminal. No handoff drift.",
  location: "Hyderabad · Warangal · Available Worldwide",
  coordinates: "17.38° N 78.48° E",
  year: "2026",
  availability: "Available for Q1 & Q2 Projects",
  email: "ruthwiknagaruthwik@gmail.com",
  whatsapp: "https://wa.me/919999999999", // Replace with your phone if needed
  socials: {
    github: "https://github.com/ruthwik",
    linkedin: "https://linkedin.com/in/nagaruthwik",
    instagram: "https://instagram.com/ruthwik.merugu",
    twitter: "https://x.com/nagaruthwik",
  },
  metrics: [
    { label: "Production Shipped", value: "14+", note: "Enterprise & startup platforms" },
    { label: "Motion Framerate", value: "60 FPS", note: "Hardware-accelerated GSAP" },
    { label: "Handoff Loss", value: "0%", note: "Single-operator Figma to Terminal" },
    { label: "Client Retention", value: "100%", note: "No abrupt closures; ship and stay" },
  ],
};
