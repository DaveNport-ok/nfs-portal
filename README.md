# NFS Portal

A retro-styled community hub and safe-house for street racers, inspired by the iconic aesthetic of **Need for Speed: Most Wanted (2005)**. Built with vanilla web technologies and powered by Supabase Realtime.

---

## Screenshots for instance:

<p align="center">
  <img src="https://github.com/user-attachments/assets/5da40178-2687-473f-8022-3a51559bc7a4" width="48%" alt="Main" />
  <img src="https://github.com/user-attachments/assets/c1cf6b55-d244-42c7-b2bb-7f7b66a8c4be" width="48%" alt="Forum" />

</p>
<p align="center">
  <img src="https://github.com/user-attachments/assets/e400b30c-8e53-4814-a425-c655f46dc766" width="48%" alt="Leaderboard" />
  <img src="https://github.com/user-attachments/assets/cdd31ee2-abde-4d43-b00d-7f0188c907ef" width="48%" alt="Profile" />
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
