<div align="center">
  <h1>NFS Portal</h1>
  <p>
    A retro-styled community hub, inspired by the iconic aesthetic of <strong>Need for Speed: Most Wanted (2005)</strong>.<br />
    Built with vanilla web technologies and powered by Supabase Realtime.
  </p>
  <p>
    <a href="https://davenport-ok.github.io/nfs-portal"><strong>🚀 Launch NFS Portal</strong></a>
    ·
    <a href="#about-the-project">About</a>
    ·
    <a href="#screenshots">Screenshots</a>
    ·
    <a href="#features">Features</a>
    ·
    <a href="#tech-stack">Tech Stack</a>
  </p>
</div>

---

<h2 align="center">About the Project</h2>

**NFS Portal** is a full-stack community platform designed for racing enthusiasts, capturing the classic mid-2000s street racing atmosphere without heavy frontend frameworks. Visitors can browse leaderboards, garages, and forum threads in read-only guest mode, while registered racers get live DMs, profile customization, and real-time friend activity tracking.

---

<h2 align="center">Screenshots</h2>

<p align="center">
  <img src="https://github.com/user-attachments/assets/69575517-861e-4009-b396-0e3a32118ba0" width="48%" alt="Main" />
  <img src="https://github.com/user-attachments/assets/c1cf6b55-d244-42c7-b2bb-7f7b66a8c4be" width="48%" alt="Forum" />
</p>

<p align="center">
  <img src="https://github.com/user-attachments/assets/fae91b7b-16cb-4d0e-94f7-4e93fbd4561a" width="48%" alt="Leaderboard" />
  <img src="https://github.com/user-attachments/assets/548250d9-5bfb-4322-9eda-78ee0c5126cc" width="48%" alt="Profile" />
</p>

---

<h2 align="center">Features</h2>

- **Leaderboard:** Dynamic driver ratings, custom ranks, and a signature glowing frame for the #1 racer.
- **Racer Profiles & Garage:** Showcase personal rides, customize profile bio, choose frames.
- **Guest Mode (Read-Only Access):** Visitors can freely explore the leaderboard, browse garages, and read forum threads without forced registration. Interactive actions (chatting, commenting, garage uploads) are seamlessly protected.
- **Private DMs:** Instant messaging powered by Supabase Realtime channels with notification badges.
- **Community Forum:** Discussion boards with instant redirection to newly published topics, reply tagging (`@mention`), and moderation controls.
- **Steam-Style Friends Overlay:** Live tracking of friends activity.
- **Moderation Suite:** Timed mute penalties, role badges (`ADM`,`VIP`), and global broadcast announcements.

---

<h2 align="center">Tech Stack</h2>

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend as a Service:** [Supabase](https://supabase.com/)
  - Authentication (Email & Password)
  - PostgreSQL Database with Row Level Security (RLS)
  - Realtime Presence & Database Changes
  - Supabase Storage (Profile picture, attachments & car photos)

---

<h2 align="center">Get Started</h2>

<p align="center">
  👉 <a href="https://davenport-ok.github.io/nfs-portal"><strong>Launch NFS Portal</strong></a>
</p>
