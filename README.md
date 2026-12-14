# Enchanted Butterfly Aura — Minecraft Bedrock Add-on

Enchanted Butterfly Aura is a Minecraft Bedrock Edition add-on (behavior pack with a script module) that surrounds every player in the world with a giant supernatural butterfly made entirely of animated energy particles. The butterfly has two perfectly symmetrical wings with curved Bezier-curve outlines, clear upper and lower lobes, intricate inner veins, glowing energy streams that travel from the body toward the wing tips, a slim glowing energy body, curved antennae, and drifting magical motes orbiting the whole formation. The wings beat smoothly in a looping animation, the formation rotates with the player's view direction, and everything is drawn dynamically with particles — no textures or resource pack required.

## Install

1. Download the pack (`.mcaddon` or the raw `ButterflyAura_BP` folder).
2. Open the `.mcaddon` file on any device with Minecraft Bedrock Edition 1.26.40 or newer — Minecraft imports it automatically.
3. Create or edit a world and activate the **Butterfly Aura** behavior pack in the world's Add-Ons / Behavior Packs section.
4. Enable the "Beta APIs" experiment for the world (required because the pack uses the `@minecraft/server` script API).

## Use

1. Load the world with the pack active.
2. The butterfly aura appears automatically around every player — no commands, items or configuration are needed.
3. Walk and look around: the butterfly follows the player and rotates with the view direction.
4. Optional customization: open `scripts/main.js` and edit the particle styles in the `P` table at the top, or adjust the `SPAWN_INTERVAL` and `CYCLE_FRAMES` constants to change animation speed.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/6e5f8ff8-b863-4685-81c0-4986201cc74b?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=6e5f8ff8-b863-4685-81c0-4986201cc74b
