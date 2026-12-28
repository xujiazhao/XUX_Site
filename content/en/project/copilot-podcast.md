---
title: "Copilot Podcast"
date: "2026-02-21"
skill: ["Vibe Coding"]
coverImage: "/assets/cover-image/copilot-podcast.webp"
sorting: 13
intro: "Led Copilot Podcast from 0 to 1 as DRI at Microsoft"
featuredIn: ["ai"]
displayIn: ["consumer"]
personaIntros:
  ai: "Led the launch of personalized news podcasts in Copilot"
  consumer: "A continuous feed of personalized news podcasts for the commute"
---

<div class="side-by-side">
  <div class="side-preview">
    <div class="mobile-preview" data-autoplay="true" style="height: 80vh; max-height: 844px; aspect-ratio: 390 / 844; border-radius: 40px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1); position: relative;">
      <iframe
        src="https://xujiazhao.github.io/copilot-podcast-ux/podcast-mobile.html"
        style="border: none;"
        title="Copilot Podcast UX"
      ></iframe>
    </div>
  </div>
  <div class="side-content">

What if you could listen to the news you care about as a podcast on your commute? I started **Copilot Podcast** at Microsoft in the second half of 2025. As project lead (DRI), I set the roadmap and feature priorities, built a prototype that turned RSS news feeds into conversations, and led the team that delivered the MVP.

### How It Works

By leveraging podcast generation technology, we transform partners' text-based news content into engaging, conversational audio streams. Inside Copilot, a dedicated podcast page offers an **endless, personalized podcast stream**.

- Each topic links back to its source article for deeper reading
- Users can skip topics they don't like — Copilot updates the playlist based on their preferences
- The stream is limitless — listen during a commute, a workout, or any idle moment

We wanted continuous playback to keep listeners engaged for longer. We also explored placing relevant ads between segments.

### Behind the Scenes

At the core is podcast generation AI that doesn't just convert text to speech — it creates a real podcast experience:

- **Multiple formats** — single-host monologue, two-person dialogue, or three-person casual conversation
- **Voice customization** — partners can clone and customize host voices to match their brand identity
- **Dynamic playlists** — Copilot generates personalized feeds based on each user's interests

This encourages partners to bring more content into the podcast format, expanding the content ecosystem while redefining how users consume information through Copilot.

### Vision

Copilot Podcast is not just a new listening experience — it's a scalable platform powered by generative AI, bridging the gap between text-based content production and audio-first consumption.

  </div>
</div>

## Proof of Concept

This is a fully functional demo that converts any RSS news feed into a natural, conversational podcast in real time. It uses a TTS model with custom-cloned voice profiles to produce organic dialogue — the conversations sound authentic, and the content is sourced directly from real news articles.

<div style="padding: 2rem 0;">
  <div style="width: 100%; height: 80vh; max-height: 900px; border-radius: 16px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1);">
    <iframe
      src="https://podcast-a3gecpdsdwb4hhfh.canadacentral-01.azurewebsites.net/"
      style="width: 100%; height: 100%; border: none;"
      title="Copilot Podcast Web App"
    ></iframe>
  </div>
</div>
