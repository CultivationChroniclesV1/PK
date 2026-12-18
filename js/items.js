const huntItemData = {
    "Cloudstep Boots": {
        name: "Cloudstep Boots",
        description: "Soft-soled boots woven with windsilk; each step feels lighter.",
        stats: {dodge: 0.04},
        price: 180,
        dropChance: 0.24,
    },
    "Jadeheart Pendant": {
        name: "Jadeheart Pendant",
        description: "A warm jade keepsake that steadies the wearer's pulse.",
        stats: {vitality: 3, maxAge: 1},
        price: 220,
        dropChance: 0.18,
    },
    "Ironroot Bracers": {
        name: "Ironroot Bracers",
        description: "Dense bracers that turn disciplined strikes into heavier blows.",
        stats: {strength: 3},
        price: 260,
        dropChance: 0.20,
    },
    "Moonlit Bead": {
        name: "Moonlit Bead",
        description: "A pale bead holding a trace of quiet moon qi.",
        stats: {vitality: 2, dodge: 0.02},
        price: 340,
        dropChance: 0.16,
    },
    "Stormscale Charm": {
        name: "Stormscale Charm",
        description: "A charged scale that sharpens the wearer's reflexes.",
        stats: {strength: 2, dodge: 0.03},
        price: 420,
        dropChance: 0.14,
    },
}

const huntEnemyData = [
    {name: "Mossback Hare", realm: 0, stage: 1, hp: 24, damage: 4, stones: 8, icon: "🐇", drops: ["Cloudstep Boots", "Jadeheart Pendant"]},
    {name: "Cavefang Wolf", realm: 0, stage: 4, hp: 42, damage: 7, stones: 15, icon: "🐺", drops: ["Ironroot Bracers", "Cloudstep Boots"]},
    {name: "Bramblehide Boar", realm: 0, stage: 8, hp: 65, damage: 10, stones: 25, icon: "🐗", drops: ["Jadeheart Pendant", "Ironroot Bracers"]},
    {name: "Ashwing Crow", realm: 1, stage: 1, hp: 95, damage: 14, stones: 40, icon: "🐦", drops: ["Moonlit Bead", "Cloudstep Boots"]},
    {name: "Stonehorn Stag", realm: 1, stage: 6, hp: 140, damage: 19, stones: 65, icon: "🦌", drops: ["Ironroot Bracers", "Jadeheart Pendant"]},
    {name: "Thunderjaw Ape", realm: 2, stage: 1, hp: 210, damage: 26, stones: 100, icon: "🐒", drops: ["Stormscale Charm", "Moonlit Bead"]},
    {name: "Duskfang Tiger", realm: 3, stage: 1, hp: 320, damage: 34, stones: 160, icon: "🐅", drops: ["Stormscale Charm", "Ironroot Bracers"]},
    {name: "Cloudcoil Serpent", realm: 4, stage: 1, hp: 480, damage: 45, stones: 260, icon: "🐍", drops: ["Moonlit Bead", "Jadeheart Pendant"]},
    {name: "Jadeback Tortoise", realm: 5, stage: 1, hp: 680, damage: 54, stones: 420, icon: "🐢", drops: ["Jadeheart Pendant", "Stormscale Charm"]},
    {name: "Flamecrest Crane", realm: 6, stage: 1, hp: 920, damage: 65, stones: 700, icon: "🦅", drops: ["Moonlit Bead", "Cloudstep Boots"]},
]
