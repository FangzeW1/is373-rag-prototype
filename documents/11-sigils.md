# Sigils — Collectible Emblem Game

## Ownership and purpose
Sigils is Fangze Wang's personal creative software project, not a course group assignment. It is a browser-based game about collecting symbolic emblems representing concepts, elements, emotions and other ideas. The game explores original programmatically drawn artwork, game-system design, responsive interaction and client-side persistence. It is separate from ATLAS, Bench & Bolt, Career Pathway Explorer and the RAG chatbot.

## Draws, rarity and collection
Each draw reveals four distinct emblems through weighted sampling without replacement. The player may reveal them individually or immediately, depending on the selected draw mode. Standard rarity tiers are Common, Uncommon, Rare, Epic, Mythic and Transcendent; a special Unclassified entry is also present. Higher rarity is less likely in an ordinary draw. Duplicates grant rarity-dependent essence. A Discovery draw costs 12 essence and guarantees at least one previously undiscovered emblem while discoveries remain. The collection tracks discoveries and lets players revisit artwork. The catalog evolves; do not infer a fixed current count or drop rate without checking the corresponding source revision.

## Rituals and strategy
Rituals unlock after ten discovered emblems. The player selects from offered emblems to fill six ring positions and a central focus, considering rarity, elemental or conceptual affinities and the ritual's objective. The seven family categories are Elemental, Material, Living, Emotional, Conceptual, Ethereal and Cosmic. The scoring system combines rarity power, connections and objective bonuses: same-family connections award three points on the ring and two to the focus, related-family connections award two on the ring and one to the focus, and unrelated connections award zero. Different objectives encourage ring, focus or variety strategies. Completing rituals earns essence based on performance without consuming collection emblems.

## Artwork and implementation
Vanilla JavaScript modules separate the catalog, draw algorithm, collection persistence, ritual scoring, audio and chamber navigation. Canvas-rendered geometric and symbolic artwork uses original programmatic drawing rather than external image assets. The Draw, Rituals and Collection chambers share a persistent game shell, with navigational transitions and responsive layouts. There is no server-side AI requirement or user account system.

## Audio and interaction
A persistent music engine plays atmospheric tracks across chambers, with shuffle, fades and pauses between tracks. Separate master, music and sound-effects controls let the player adjust or disable playback. Sound effects respond to card draws and reveals, emblem pickup and placement, and completing rituals. Browser audio requires user activation; playback responds to tab visibility. Audio sources and licensing credits are documented separately; original programmatically drawn emblem artwork does not imply Fangze composed all music or recorded the sounds.

## Persistence and limitations
Collection discoveries, essence, pending discovery draws, ritual state and settings are stored locally when browser storage is available. Progress can be lost by clearing site data and does not synchronize between browsers or devices. No real-money purchases, backend service or account are required. The game is an ongoing personal project; no user counts or externally validated outcomes are established.

## Sources
- [Playable game](https://fangzew1.github.io/sigils/)
- [Game repository](https://github.com/FangzeW1/sigils)
- [Portfolio case study](https://fangzew1.github.io/portfolio-research/sigils-case-study.html)
- [Audio credits](https://github.com/FangzeW1/sigils/blob/main/audio/CREDITS.md)

Implementation reviewed December 18, 2026.
