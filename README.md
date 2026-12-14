# NFS Portal

A retro-styled community hub and safe-house for street racers, inspired by the iconic aesthetic of **Need for Speed: Most Wanted (2005)**. Built with vanilla web technologies and powered by Supabase Realtime.

---

## Screenshots for instance:

<p align="center">
  <img src="https://github.com/user-attachments/assets/69575517-861e-4009-b396-0e3a32118ba0" width="48%" alt="Main" />
  <img src="https://github.com/user-attachments/assets/c1cf6b55-d244-42c7-b2bb-7f7b66a8c4be" width="48%" alt="Forum" />

<p align="center">
  <img src="https://github.com/user-attachments/assets/64d4d83b-e89d-4cd8-8798-8075cb5279b2" width="48%" alt="Leaderboard" />
  <img src="https://github.com/user-attachments/assets/744e4586-0094-4cb3-bc62-fd8bf9ae2138" width="48%" alt="Profile" />
</p>

---

## Features

- **Leaderboard:** Dynamic driver ratings, custom ranks, and a signature glowing frame for the #1 racer.
- **Racer Profiles & Garage:** Showcase personal rides, customize profile bio, choose frames.
- **Guest Mode (Read-Only Access):** Visitors can freely explore the leaderboard, browse garages, and read forum threads without forced registration. Interactive actions (chatting, commenting, garage uploads) are seamlessly protected.
- **Private DMs:** Instant messaging powered by Supabase Realtime channels with notification badges.
- **Community Forum:** Discussion boards with instant redirection to newly published topics, reply tagging (`@mention`), and moderation controls.
- **Steam-Style Friends Overlay:** Live tracking of friends activity.
- **Moderation Suite:** Timed mute penalties, role badges (`ADM`, `MOD`, `VIP`), and global broadcast announcements.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend as a Service:** [Supabase](https://supabase.com/)
  - Authentication (Email & Password)
  - PostgreSQL Database with Row Level Security (RLS)
  - Realtime Presence & Database Changes
  - Supabase Storage (Avatars, attachments & car photos)

---

## Get started

👉 **[Launch NFS Portal](https://davenport-ok.github.io/nfs-portal)**
