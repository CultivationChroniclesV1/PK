var gameData = {
    taskData: {},
    itemData: {},

    coins: 0,
    days: 365 * 14,
    evil: 0,
    paused: false,
    timeWarpingEnabled: true,

    rebirthOneCount: 0,
    rebirthTwoCount: 0,

    currentJob: null,
    currentSkill: null,
    currentProperty: null,
    currentMisc: null,
    qi: 0,
    totalQi: 0,
    stage: 1,
    realmIndex: 0,
    lifespanBonus: 0,
    lifespanPenalty: 0,
    inventory: [],
    storyLog: [],
    battleLog: [],
    lastLoggedYear: 14,
    huntCount: 0,
    pathUpgrades: {},
}

var tempData = {}

var skillWithLowestMaxXp = null

const autoPromoteElement = document.getElementById("autoPromote")
const autoLearnElement = document.getElementById("autoLearn")

const updateSpeed = 20

const baseLifespan = 365 * 70

const baseGameSpeed = 4
const saveDatabaseName = "cultivation-chronicles"
const saveStoreName = "cultivation-saves"
const saveRecordKey = "main-save"
const saveFormatName = "cultivation-chronicles-save"
const saveFormatVersion = 1

let saveDatabasePromise
let saveBlocked = false
let lastUiUpdate = 0

const permanentUnlocks = ["Scheduling", "Shop", "Automation", "Quick task display"]

const jobBaseData = {
    "Beggar": {name: "Beggar", maxXp: 50, income: 5},
    "Farmer": {name: "Farmer", maxXp: 100, income: 9},
    "Fisherman": {name: "Fisherman", maxXp: 200, income: 15},
    "Miner": {name: "Miner", maxXp: 400, income: 40},
    "Blacksmith": {name: "Blacksmith", maxXp: 800, income: 80},
    "Merchant": {name: "Merchant", maxXp: 1600, income: 150},

    "Squire": {name: "Squire", maxXp: 100, income: 5},
    "Footman": {name: "Footman", maxXp: 1000, income: 50},
    "Veteran footman": {name: "Veteran footman", maxXp: 10000, income: 120},
    "Knight": {name: "Knight", maxXp: 100000, income: 300},
    "Veteran knight": {name: "Veteran knight", maxXp: 1000000, income: 1000},
    "Elite knight": {name: "Elite knight", maxXp: 7500000, income: 3000},
    "Holy knight": {name: "Holy knight", maxXp: 40000000, income: 15000},
    "Legendary knight": {name: "Legendary knight", maxXp: 150000000, income: 50000},

    "Student": {name: "Student", maxXp: 100000, income: 100},
    "Apprentice mage": {name: "Apprentice mage", maxXp: 1000000, income: 1000},
    "Mage": {name: "Mage", maxXp: 10000000, income: 7500},
    "Wizard": {name: "Wizard", maxXp: 100000000, income: 50000},
    "Master wizard": {name: "Master wizard", maxXp: 10000000000, income: 250000},
    "Chairman": {name: "Chairman", maxXp: 1000000000000, income: 1000000},
}

const skillBaseData = {
    "Concentration": {name: "Concentration", maxXp: 100, effect: 0.01, description: "Dao art practice"},
    "Productivity": {name: "Productivity", maxXp: 100, effect: 0.01, description: "Path practice"},
    "Bargaining": {name: "Bargaining", maxXp: 100, effect: -0.01, description: "Expenses"},
    "Meditation": {name: "Meditation", maxXp: 100, effect: 0.01, description: "Qi practice"},

    "Strength": {name: "Strength", maxXp: 100, effect: 0.01, description: "Military pay"},
    "Battle tactics": {name: "Battle tactics", maxXp: 100, effect: 0.01, description: "Military practice"},
    "Muscle memory": {name: "Muscle memory", maxXp: 100, effect: 0.01, description: "Body practice"},

    "Mana control": {name: "Mana control", maxXp: 100, effect: 0.01, description: "T.A.A. xp"},
    "Immortality": {name: "Immortality", maxXp: 100, effect: 0.01, description: "Longer lifespan"},
    "Time warping": {name: "Time warping", maxXp: 100, effect: 0.01, description: "Gamespeed"},
    "Super immortality": {name: "Super immortality", maxXp: 100, effect: 0.01, description: "Longer lifespan"},

    "Dark influence": {name: "Dark influence", maxXp: 100, effect: 0.01, description: "All practice"},
    "Evil control": {name: "Evil control", maxXp: 100, effect: 0.01, description: "Evil gain"},
    "Intimidation": {name: "Intimidation", maxXp: 100, effect: -0.01, description: "Expenses"},
    "Demon training": {name: "Demon training", maxXp: 100, effect: 0.01, description: "All practice"},
    "Blood meditation": {name: "Blood meditation", maxXp: 100, effect: 0.01, description: "Evil gain"},
    "Demon's wealth": {name: "Demon's wealth", maxXp: 100, effect: 0.002, description: "Job pay"},

}

const itemBaseData = {
    "Homeless": {name: "Homeless", expense: 0, effect: 1},
    "Tent": {name: "Tent", expense: 15, effect: 1.4},
    "Wooden hut": {name: "Wooden hut", expense: 100, effect: 2},
    "Cottage": {name: "Cottage", expense: 750, effect: 3.5},
    "House": {name: "House", expense: 3000, effect: 6},
    "Large house": {name: "Large house", expense: 25000, effect: 12},
    "Small palace": {name: "Small palace", expense: 300000, effect: 25},
    "Grand palace": {name: "Grand palace", expense: 5000000, effect: 60},

    "Book": {name: "Book", expense: 10, effect: 1.5, description: "Dao art practice"},
    "Dumbbells": {name: "Dumbbells", expense: 50, effect: 1.5, description: "Body practice"},
    "Personal squire": {name: "Personal squire", expense: 200, effect: 2, description: "Path practice"},
    "Steel longsword": {name: "Steel longsword", expense: 1000, effect: 2, description: "Military practice"},
    "Butler": {name: "Butler", expense: 7500, effect: 1.5, description: "Cultivation focus"},
    "Sapphire charm": {name: "Sapphire charm", expense: 50000, effect: 3, description: "Qi arts practice"},
    "Study desk": {name: "Study desk", expense: 1000000, effect: 2, description: "Dao art practice"},
    "Library": {name: "Library", expense: 10000000, effect: 1.5, description: "Dao art practice"},
}

const jobCategories = {
    "Common work": ["Beggar", "Farmer", "Fisherman", "Miner", "Blacksmith", "Merchant"],
    "Military" : ["Squire", "Footman", "Veteran footman", "Knight", "Veteran knight", "Elite knight", "Holy knight", "Legendary knight"],
    "The Arcane Association" : ["Student", "Apprentice mage", "Mage", "Wizard", "Master wizard", "Chairman"]
}

const skillCategories = {
    "Fundamentals": ["Concentration", "Productivity", "Bargaining", "Meditation"],
    "Combat": ["Strength", "Battle tactics", "Muscle memory"],
    "Magic": ["Mana control", "Immortality", "Time warping", "Super immortality"],
    "Dark magic": ["Dark influence", "Evil control", "Intimidation", "Demon training", "Blood meditation", "Demon's wealth"]
}

const itemCategories = {
    "Properties": ["Homeless", "Tent", "Wooden hut", "Cottage", "House", "Large house", "Small palace", "Grand palace"],
    "Misc": ["Book", "Dumbbells", "Personal squire", "Steel longsword", "Butler", "Sapphire charm", "Study desk", "Library"]
}

const cultivationNames = {
    "Beggar": "Wandering Mortal",
    "Farmer": "Spirit Herb Tender",
    "Fisherman": "River Qi Gatherer",
    "Miner": "Ore Vein Prospector",
    "Blacksmith": "Artifact Smith",
    "Merchant": "Spirit Market Trader",
    "Squire": "Outer Sect Disciple",
    "Footman": "Sword Disciplinarian",
    "Veteran footman": "Inner Sect Disciple",
    "Knight": "Sword Elder",
    "Veteran knight": "Sword Protector",
    "Elite knight": "Golden Core Guardian",
    "Holy knight": "Nascent Soul Guardian",
    "Legendary knight": "Dao Protector",
    "Student": "Scripture Student",
    "Apprentice mage": "Formation Apprentice",
    "Mage": "Formation Adept",
    "Wizard": "Formation Master",
    "Master wizard": "Grand Formation Elder",
    "Chairman": "Sect Master",
    "Concentration": "Focused Mind",
    "Productivity": "Disciplined Practice",
    "Bargaining": "Spirit Trade",
    "Meditation": "Dao Meditation",
    "Strength": "Body Tempering",
    "Battle tactics": "Sword Intent",
    "Muscle memory": "Iron Body Method",
    "Mana control": "Qi Circulation",
    "Immortality": "Longevity Scripture",
    "Time warping": "Temporal Dao",
    "Super immortality": "Immortal Constitution",
    "Dark influence": "Demonic Dao",
    "Evil control": "Demonic Qi Control",
    "Intimidation": "Dreadful Presence",
    "Demon training": "Demon Body Refinement",
    "Blood meditation": "Blood Dao",
    "Demon's wealth": "Demonic Fortune",
    "Homeless": "Open-Air Meditation",
    "Tent": "Cloth Cultivation Shelter",
    "Wooden hut": "Hermit's Hut",
    "Cottage": "Mountain Retreat",
    "House": "Sect Residence",
    "Large house": "Inner-Court Residence",
    "Small palace": "Jade Pavilion",
    "Grand palace": "Celestial Palace",
    "Book": "Cultivation Manual",
    "Dumbbells": "Stone Training Weights",
    "Personal squire": "Spirit Attendant",
    "Steel longsword": "Spirit-forged Blade",
    "Butler": "Household Steward",
    "Sapphire charm": "Jade Qi Pendant",
    "Study desk": "Scripture Desk",
    "Library": "Sect Scripture Hall",
}

const cultivationCategories = {
    "Common work": "Mortal Paths",
    "Military": "Sword Sect",
    "The Arcane Association": "Formation & Alchemy Hall",
    "Fundamentals": "Foundational Dao",
    "Combat": "Body & Sword Arts",
    "Magic": "Qi & Longevity",
    "Dark magic": "Forbidden Dao",
    "Properties": "Abodes",
    "Misc": "Treasures",
}

const cultivationRealms = [
    {name: "Qi Gathering", threshold: 0},
    {name: "Foundation Establishment", threshold: 10},
    {name: "Core Formation", threshold: 30},
    {name: "Nascent Soul", threshold: 60},
    {name: "Spirit Severing", threshold: 100},
    {name: "Dao Seeking", threshold: 160},
    {name: "Immortal Ascendant", threshold: 240},
]

const pathUpgrades = [
    {name: "Spirit-Gathering Meridian", description: "Refine qi more efficiently through a clearer meridian.", qiRequired: 0, price: 120, qiBonus: 0.10, stoneBonus: 0.05},
    {name: "Sect Trade Route", description: "Open a reliable route for spirit-stone earnings.", qiRequired: 500, price: 600, qiBonus: 0.05, stoneBonus: 0.20},
    {name: "Twin Dao Foundation", description: "Balance worldly work with inner cultivation.", qiRequired: 2500, price: 2400, qiBonus: 0.20, stoneBonus: 0.20},
]

const headerRowColors = {
    "Common work": "#55a630",
    "Military": "#e63946",
    "The Arcane Association": "#C71585",
    "Fundamentals": "#4a4e69",
    "Combat": "#ff704d",
    "Magic": "#875F9A",
    "Dark magic": "#73000f",
    "Properties": "#219ebc",
    "Misc": "#b56576",
}

const tooltips = {
    "Beggar": "Struggle day and night for a couple of copper coins. It feels like you are at the brink of death each day.",
    "Farmer": "Plow the fields and grow the crops. It's not much but it's honest work.",
    "Fisherman": "Reel in various fish and sell them for a handful of coins. A relaxing but still a poor paying job.",
    "Miner": "Delve into dangerous caverns and mine valuable ores. The pay is quite meager compared to the risk involved.",
    "Blacksmith": "Smelt ores and carefully forge weapons for the military. A respectable and OK paying commoner job.",
    "Merchant": "Travel from town to town, bartering fine goods. The job pays decently well and is a lot less manually-intensive.",

    "Squire": "Carry around your knight's shield and sword along the battlefield. The pay is meagre, but the training is valuable.",
    "Footman": "Put down your life to battle with enemy soldiers. A courageous, respectable job but you are still worthless in the grand scheme of things.",
    "Veteran footman": "More skilled and useful than the average footman, take out enemy forces in battle with your might. The pay is not that bad.",
    "Knight": "Slash and pierce through enemy soldiers with ease, while covered in steel from head to toe. A decently paying and very respectable job.",
    "Veteran knight": "Utilising your unmatched combat ability, slaugher enemies effortlessly. Most footmen in the military would never be able to acquire such a well paying job like this.",
    "Elite knight": "Obliterate squadrons of enemy soldiers in one go with extraordinary proficiency, while equipped with the finest gear. Such a feared unit on the battlefield is paid extremely well.",
    "Holy knight": "Collapse entire armies in mere seconds with your magically imbued blade. The handful of elite knights who attain this level of power are showered with coins.",
    "Legendary knight": "Feared worldwide, obliterate entire nations in a blink of an eye. Roughly every century, only one holy knight is worthy of receiving such an esteemed title.",

    "Student": "Study the theory of mana and practice basic spells. There is minor pay to cover living costs, however, this is a necessary stage in becoming a mage.",
    "Apprentice mage": "Under the supervision of a mage, perform basic spells against enemies in battle. Generous pay will be provided to cover living costs.",
    "Mage": "Turn the tides of battle through casting intermediate spells and mentor other apprentices. The pay for this particular job is extremely high.",
    "Wizard": "Utilise advanced spells to ravage and destroy entire legions of enemy soldiers. Only a small percentage of mages deserve to attain this role and are rewarded with an insanely high pay.",
    "Master wizard": "Blessed with unparalleled talent, perform unbelievable feats with magic at will. It is said that a master wizard has enough destructive power to wipe an empire off the map.",
    "Chairman": "Spend your days administrating The Arcane Association and investigate the concepts of true immortality. The chairman receives ludicrous amounts of pay daily.",

    "Concentration": "Improve your learning speed through practising intense concentration activities.",
    "Productivity": "Learn to procrastinate less at work and gain more practice each day.",
    "Bargaining": "Study the tricks of the trade and persuasive skills to lower any type of expense.",
    "Meditation": "Quiet the mind and refine qi more efficiently through focused practice.",

    "Strength": "Condition your body and strength through harsh training. Stronger individuals are paid more in the military.",
    "Battle tactics": "Create and revise battle strategies, improving military training.",
    "Muscle memory": "Strengthen your neurons through habit and repetition, improving strength gains throughout the body.",

    "Mana control": "Strengthen your mana channels throughout your body, aiding you in becoming a more powerful magical user.",
    "Immortality": "Lengthen your lifespan through the means of magic. However, is this truly the immortality you have tried seeking for...?",
    "Time warping": "Bend space and time through forbidden techniques, resulting in a faster gamespeed.",
    "Super immortality": "Through harnessing ancient, forbidden techniques, lengthen your lifespan drastically beyond comprehension.",

    "Dark influence": "Encompass yourself with formidable power bestowed upon you by evil, allowing you to pick up and absorb any job or skill with ease.",
    "Evil control": "Tame the raging and growing evil within you, improving evil gain in-between rebirths.",
    "Intimidation": "Learn to emit a devilish aura which strikes extreme fear into other merchants, forcing them to give you heavy discounts.",
    "Demon training": "A mere human body is too feeble and weak to withstand evil. Train with forbidden methods to slowly manifest into a demon, capable of absorbing knowledge rapidly.",
    "Blood meditation": "Grow and culture the evil within you through the sacrifise of other living beings, drastically increasing evil gain.",
    "Demon's wealth": "Through the means of dark magic, multiply the raw matter of the coins you receive from your job.",

    "Homeless": "Sleep on the uncomfortable, filthy streets while almost freezing to death every night. It cannot get any worse than this.",
    "Tent": "A thin sheet of tattered cloth held up by a couple of feeble, wooden sticks. Horrible living conditions but at least you have a roof over your head.",
    "Wooden hut": "Shabby logs and dirty hay glued together with horse manure. Much more sturdy than a tent, however, the stench isn't very pleasant.",
    "Cottage": "Structured with a timber frame and a thatched roof. Provides decent living conditions for a fair price.",
    "House": "A building formed from stone bricks and sturdy timber, which contains a few rooms. Although quite expensive, it is a comfortable abode.",
    "Large house": "Much larger than a regular house, which boasts even more rooms and multiple floors. The building is quite spacious but comes with a hefty price tag.",
    "Small palace": "A very rich and meticulously built structure rimmed with fine metals such as silver. Extremely high expenses to maintain for a lavish lifestyle.",
    "Grand palace": "A grand residence completely composed of gold and silver. Provides the utmost luxurious and comfortable living conditions possible for a ludicrous price.",

    "Book": "A place to write down all your thoughts and discoveries, allowing you to learn a lot more quickly.",
    "Dumbbells": "Heavy tools used in strenuous exercise to toughen up and accumulate strength even faster than before. ",
    "Personal squire": "Assists you in completing day to day activities, giving you more time to be productive at work.",
    "Steel longsword": "A fine blade used to slay enemies more quickly and sharpen combat practice.",
    "Butler": "Keeps your household clean at all times and also prepares three delicious meals per day, leaving you in a happier, stress-free mood.",
    "Sapphire charm": "Embedded with a rare sapphire, this charm activates more mana channels within your body, providing a much easier time learning magic.",
    "Study desk": "A dedicated area which provides many fine stationary and equipment designed for furthering your progress in research.",
    "Library": "Stores a collection of books, each containing vast amounts of information from basic life skills to complex magic spells.",
}

const units = ["", "k", "M", "B", "T", "q", "Q", "Sx", "Sp", "Oc"];

const jobTabButton = document.getElementById("jobTabButton")

function getCultivationName(name) {
    return cultivationNames[name] || name
}

function getCultivationCategory(name) {
    return cultivationCategories[name] || name
}

function getCultivationTooltip(name, categoryType) {
    if (categoryType == itemCategories) {
        return "A sect treasure to support your cultivation and refine the spirit within."
    }
    if (categoryType == skillCategories) {
        return "Practice this Dao art to deepen your insight and strengthen your cultivation."
    }
    return "Follow this cultivation path to gain practice, spirit stones, and standing in the sect."
}

function getCultivationProfile() {
    const daoInsight = (gameData.taskData["Meditation"]?.level || 0)
        + (gameData.taskData["Concentration"]?.level || 0)
    const realm = cultivationRealms[gameData.realmIndex] || cultivationRealms[cultivationRealms.length - 1]
    const requiredQi = getStageQiRequirement()
    const progress = gameData.stage >= 12 ? 100 : Math.min(100, (gameData.qi / requiredQi) * 100)

    return {qi: gameData.qi, daoInsight, realm, progress, requiredQi}
}

function getStageQiRequirement() {
    return 300 + 150 * gameData.stage + gameData.realmIndex * 400
}

function getQiPerDay() {
    const meditation = gameData.taskData["Meditation"]?.level || 0
    const currentArtLevel = gameData.currentSkill?.level || 0
    const pathBonus = pathUpgrades
        .filter(upgrade => gameData.pathUpgrades[upgrade.name])
        .reduce((bonus, upgrade) => bonus + upgrade.qiBonus, 0)
    return (2 + meditation * 0.05 + currentArtLevel * 0.01) * (1 + pathBonus)
}

function gainCultivationQi() {
    if (gameData.stage >= 12) return
    const qiGained = getQiPerDay() * applySpeed(1)
    gameData.qi += qiGained
    gameData.totalQi += qiGained
    if (gameData.qi >= getStageQiRequirement()) {
        gameData.qi -= getStageQiRequirement()
        gameData.stage += 1
        addStoryEntry(`Your Dao arts gather enough qi to advance to stage ${gameData.stage} of ${cultivationRealms[gameData.realmIndex].name}.`)
        renderHunting()
    }
}

function getBaseLog(x, y) {
    return Math.log(y) / Math.log(x);
}

function getBindedTaskEffect(taskName) {
    var task = gameData.taskData[taskName]
    return task.getEffect.bind(task)
}

function getBindedItemEffect(itemName) {
    var item = gameData.itemData[itemName]
    return item.getEffect.bind(item)
}

function addMultipliers() {
    for (taskName in gameData.taskData) {
        var task = gameData.taskData[taskName]

        task.xpMultipliers = []
        if (task instanceof Job) task.incomeMultipliers = []

        task.xpMultipliers.push(task.getMaxLevelMultiplier.bind(task))
        task.xpMultipliers.push(getCultivationFocus)
        task.xpMultipliers.push(getBindedTaskEffect("Dark influence"))
        task.xpMultipliers.push(getBindedTaskEffect("Demon training"))

        if (task instanceof Job) {
            task.incomeMultipliers.push(task.getLevelMultiplier.bind(task))
            task.incomeMultipliers.push(getBindedTaskEffect("Demon's wealth"))
            task.xpMultipliers.push(getBindedTaskEffect("Productivity"))
            task.xpMultipliers.push(getBindedItemEffect("Personal squire"))
        } else if (task instanceof Skill) {
            task.xpMultipliers.push(getBindedTaskEffect("Concentration"))
            task.xpMultipliers.push(getBindedItemEffect("Book"))
            task.xpMultipliers.push(getBindedItemEffect("Study desk"))
            task.xpMultipliers.push(getBindedItemEffect("Library"))
        }

        if (jobCategories["Military"].includes(task.name)) {
            task.incomeMultipliers.push(getBindedTaskEffect("Strength"))
            task.xpMultipliers.push(getBindedTaskEffect("Battle tactics"))
            task.xpMultipliers.push(getBindedItemEffect("Steel longsword"))
        } else if (task.name == "Strength") {
            task.xpMultipliers.push(getBindedTaskEffect("Muscle memory"))
            task.xpMultipliers.push(getBindedItemEffect("Dumbbells"))
        } else if (skillCategories["Magic"].includes(task.name)) {
            task.xpMultipliers.push(getBindedItemEffect("Sapphire charm"))
        } else if (jobCategories["The Arcane Association"].includes(task.name)) {
            task.xpMultipliers.push(getBindedTaskEffect("Mana control"))
        } else if (skillCategories["Dark magic"].includes(task.name)) {
            task.xpMultipliers.push(getEvil)
        }
    }

    for (itemName in gameData.itemData) {
        var item = gameData.itemData[itemName]
        item.expenseMultipliers = []
        item.expenseMultipliers.push(getBindedTaskEffect("Bargaining"))
        item.expenseMultipliers.push(getBindedTaskEffect("Intimidation"))
    }
}

function setCustomEffects() {
    var bargaining = gameData.taskData["Bargaining"]
    bargaining.getEffect = function() {
        var multiplier = 1 - getBaseLog(7, bargaining.level + 1) / 10
        if (multiplier < 0.1) {multiplier = 0.1}
        return multiplier
    }

    var intimidation = gameData.taskData["Intimidation"]
    intimidation.getEffect = function() {
        var multiplier = 1 - getBaseLog(7, intimidation.level + 1) / 10
        if (multiplier < 0.1) {multiplier = 0.1}
        return multiplier
    }

    var timeWarping = gameData.taskData["Time warping"]
    timeWarping.getEffect = function() {
        var multiplier = 1 + getBaseLog(13, timeWarping.level + 1)
        return multiplier
    }

    var immortality = gameData.taskData["Immortality"]
    immortality.getEffect = function() {
        var multiplier = 1 + getBaseLog(33, immortality.level + 1)
        return multiplier
    }
}

function getCultivationFocus() {
    var meditationEffect = getBindedTaskEffect("Meditation")
    var butlerEffect = getBindedItemEffect("Butler")
    return meditationEffect() * butlerEffect() * gameData.currentProperty.getEffect()
}

function getPathStoneMultiplier() {
    return 1 + pathUpgrades
        .filter(upgrade => gameData.pathUpgrades[upgrade.name])
        .reduce((bonus, upgrade) => bonus + upgrade.stoneBonus, 0)
}

function getEvil() {
    return gameData.evil
}

function applyMultipliers(value, multipliers) {
    var finalMultiplier = 1
    multipliers.forEach(function(multiplierFunction) {
        var multiplier = multiplierFunction()
        finalMultiplier *= multiplier
    })
    var finalValue = Math.round(value * finalMultiplier)
    return finalValue
}

function applySpeed(value) {
    return value * getGameSpeed() / updateSpeed
}

function getEvilGain() {
    var evilControl = gameData.taskData["Evil control"]
    var bloodMeditation = gameData.taskData["Blood meditation"]
    var evil = evilControl.getEffect() * bloodMeditation.getEffect()
    return evil
}

function getGameSpeed() {
    var timeWarping = gameData.taskData["Time warping"]
    var timeWarpingSpeed = gameData.timeWarpingEnabled ? timeWarping.getEffect() : 1
    var gameSpeed = baseGameSpeed * +!gameData.paused * +isAlive() * timeWarpingSpeed
    return gameSpeed
}

function applyExpenses() {
    var coins = applySpeed(getExpense())
    gameData.coins -= coins
    if (gameData.coins < 0) {
        goBankrupt()
    }
}

function getExpense() {
    var expense = 0
    expense += gameData.currentProperty.getExpense()
    for (misc of gameData.currentMisc) {
        expense += misc.getExpense()
    }
    return expense
}

function goBankrupt() {
    if (gameData.currentProperty.name !== "Homeless" || gameData.currentMisc.length) {
        addStoryEntry("Unable to meet daily upkeep, you lost your residence and treasures.")
    }
    gameData.coins = 0
    gameData.currentProperty = gameData.itemData["Homeless"]
    gameData.currentMisc = []
}

function setTab(element, selectedTab) {

    var tabs = Array.prototype.slice.call(document.getElementsByClassName("tab"))
    tabs.forEach(function(tab) {
        tab.style.display = "none"
    })
    document.getElementById(selectedTab).style.display = "block"

    const activeButton = document.querySelector(`.tabButton[onclick*="'${selectedTab}'"]`)
    var tabButtons = document.getElementsByClassName("tabButton")
    for (tabButton of tabButtons) {
        tabButton.classList.remove("w3-blue-gray")
    }
    document.getElementById("inventoryButton").classList.remove("w3-blue-gray")
    if (activeButton) activeButton.classList.add("w3-blue-gray")
}

function addStoryEntry(message, shouldRender = true) {
    gameData.storyLog.unshift({year: daysToYears(gameData.days), message})
    gameData.storyLog.length = Math.min(gameData.storyLog.length, 100)
    if (shouldRender) renderLogs()
}

function addBattleEntry(result) {
    gameData.battleLog.unshift(result)
    gameData.battleLog.length = Math.min(gameData.battleLog.length, 100)
    renderLogs()
}

function showLog(type) {
    const storyPanel = document.getElementById("storyLogPanel")
    const battlePanel = document.getElementById("battleLogPanel")
    const isStory = type === "story"
    storyPanel.classList.toggle("hidden", !isStory)
    battlePanel.classList.toggle("hidden", isStory)
    document.querySelectorAll(".log-tab-button").forEach((button, index) => {
        button.classList.toggle("selected", index === (isStory ? 0 : 1))
    })
}

function openPanel(panelName) {
    if (panelName === "stats") {
        document.getElementById("statsDialog").showModal()
        return
    }
    const buttons = Array.from(document.querySelectorAll(".tabButton"))
    const buttonByPanel = {
        inventory: document.getElementById("inventoryButton"),
    }
    setTab(buttonByPanel[panelName] || buttons[0], panelName)
}

function buyPathUpgrade(name) {
    const upgrade = pathUpgrades.find(candidate => candidate.name === name)
    if (!upgrade || gameData.pathUpgrades[name] || gameData.totalQi < upgrade.qiRequired || gameData.coins < upgrade.price) return
    gameData.coins -= upgrade.price
    gameData.pathUpgrades[name] = true
    addStoryEntry(`Unlocked the ${upgrade.name} path for ${upgrade.price} spirit stones. Its qi requirement was met without spending qi.`)
    updateUI()
    renderPathUpgrades()
}

function renderPathUpgrades() {
    const list = document.getElementById("pathUpgradeList")
    list.replaceChildren()
    pathUpgrades.forEach(upgrade => {
        const card = document.createElement("article")
        card.className = "inventory-card"
        const title = document.createElement("div")
        title.className = "inventory-card-title"
        title.textContent = upgrade.name
        const description = document.createElement("p")
        description.textContent = `${upgrade.description} +${Math.round(upgrade.qiBonus * 100)}% qi, +${Math.round(upgrade.stoneBonus * 100)}% spirit stones. Requires ${format(upgrade.qiRequired)} qi gathered this life.`
        const button = document.createElement("button")
        button.className = "w3-button"
        button.dataset.pathUpgrade = upgrade.name
        button.dataset.price = upgrade.price
        button.dataset.qiRequired = upgrade.qiRequired
        button.textContent = gameData.pathUpgrades[upgrade.name] ? "Unlocked" : `Unlock · ${upgrade.price} spirit stones`
        button.disabled = Boolean(gameData.pathUpgrades[upgrade.name])
            || gameData.totalQi < upgrade.qiRequired
            || gameData.coins < upgrade.price
        button.onclick = () => buyPathUpgrade(upgrade.name)
        card.append(title, description, button)
        list.appendChild(card)
    })
}

function updateMarketButtonStates() {
    document.querySelectorAll("[data-path-upgrade]").forEach(button => {
        const name = button.dataset.pathUpgrade
        const isUnlocked = Boolean(gameData.pathUpgrades[name])
        button.disabled = isUnlocked || gameData.totalQi < Number(button.dataset.qiRequired)
            || gameData.coins < Number(button.dataset.price)
        button.textContent = isUnlocked ? "Unlocked" : `Unlock · ${button.dataset.price} spirit stones`
    })
    document.querySelectorAll("[data-hunt-price]").forEach(button => {
        button.disabled = gameData.coins < Number(button.dataset.huntPrice)
    })
}

function setPause() {
    gameData.paused = !gameData.paused
}

function setTimeWarping() {
    gameData.timeWarpingEnabled = !gameData.timeWarpingEnabled
}

function setTask(taskName) {
    var task = gameData.taskData[taskName]
    task instanceof Job ? gameData.currentJob = task : gameData.currentSkill = task
    addStoryEntry(`You began ${task instanceof Job ? "working as" : "practising"} ${getCultivationName(taskName)}.`)
}

function setProperty(propertyName) {
    var property = gameData.itemData[propertyName]
    gameData.currentProperty = property
    addStoryEntry(`You equipped ${getCultivationName(propertyName)}.`)
}

function setMisc(miscName) {
    var misc = gameData.itemData[miscName]
    if (gameData.currentMisc.includes(misc)) {
        for (i = 0; i < gameData.currentMisc.length; i++) {
            if (gameData.currentMisc[i] == misc) {
                gameData.currentMisc.splice(i, 1)
            }
        }
    } else {
        gameData.currentMisc.push(misc)
    }
    addStoryEntry(`${gameData.currentMisc.includes(misc) ? "Equipped" : "Unequipped"} ${getCultivationName(miscName)}.`)
}

function getAttributes() {
    const equipped = gameData.inventory.filter(item => item.equipped)
    const itemStat = key => equipped.reduce((total, item) => total + (item.stats?.[key] || 0), 0)
    const strength = 10 + (gameData.taskData["Strength"]?.level || 0) + itemStat("strength")
    const vitality = 10 + (gameData.taskData["Meditation"]?.level || 0) + itemStat("vitality")
    const dodge = Math.min(0.55, 0.02 + (gameData.taskData["Battle tactics"]?.level || 0) * 0.001 + itemStat("dodge"))
    const maxHealth = Math.round(100 + vitality * 20)
    return {strength, vitality, dodge, maxHealth}
}

function huntEnemy(enemyName) {
    const enemy = huntEnemyData.find(candidate => candidate.name === enemyName)
    if (!enemy || !isEnemyUnlocked(enemy)) return

    const stats = getAttributes()
    let enemyHealth = enemy.hp * (1 + gameData.realmIndex * 0.25)
    let playerHealth = stats.maxHealth
    const playerDamage = Math.max(1, stats.strength * 4)
    while (enemyHealth > 0 && playerHealth > 0) {
        enemyHealth -= playerDamage
        if (enemyHealth > 0 && Math.random() >= stats.dodge) playerHealth -= enemy.damage
    }

    gameData.huntCount += 1
    if (enemyHealth <= 0) {
        const stones = Math.round(enemy.stones * (1 + gameData.realmIndex * 0.2))
        gameData.coins += stones
        const droppedItem = enemy.drops
            .map(name => huntItemData[name])
            .find(item => Math.random() < item.dropChance)
        const reward = droppedItem ? addInventoryItem(droppedItem) : null
        addBattleEntry({
            result: "victory",
            year: daysToYears(gameData.days),
            enemy: enemy.name,
            message: `Victory against ${enemy.name}. Gained ${format(stones)} spirit stones${reward ? ` and found ${reward.name} (${formatItemStats(reward.stats)}).` : "."}`,
            item: reward?.name || null,
        })
        if (reward) renderInventory()
        addStoryEntry(`You returned from the hunt after defeating ${enemy.name}${reward ? ` and discovering ${reward.name}` : ""}.`)
    } else {
        addBattleEntry({
            result: "defeat",
            year: daysToYears(gameData.days),
            enemy: enemy.name,
            message: `Defeat against ${enemy.name}. You recovered safely; no lifespan was lost.`,
            item: null,
        })
        addStoryEntry(`Your hunt for ${enemy.name} went poorly, but you recovered without lasting harm.`)
    }
    updateUI()
}

function isEnemyUnlocked(enemy) {
    return gameData.realmIndex > enemy.realm
        || (gameData.realmIndex === enemy.realm && gameData.stage >= enemy.stage)
}

function addInventoryItem(itemDefinition) {
    const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: itemDefinition.name,
        description: itemDefinition.description,
        stats: itemDefinition.stats,
        equipped: false,
    }
    gameData.inventory.push(item)
    return item
}

function buyHuntItem(itemName) {
    const item = huntItemData[itemName]
    if (!item || gameData.coins < item.price) return
    gameData.coins -= item.price
    const bought = addInventoryItem(item)
    addStoryEntry(`Purchased ${bought.name} from the Spirit Market for ${item.price} spirit stones.`)
    renderInventory()
    updateUI()
}

function toggleEquipItem(itemId) {
    const item = gameData.inventory.find(candidate => candidate.id === itemId)
    if (!item) return
    item.equipped = !item.equipped
    addStoryEntry(`${item.equipped ? "Equipped" : "Unequipped"} ${item.name}.`)
    renderInventory()
    updateUI()
}

function showHuntReward(itemNames, enemyName) {
    const dialog = document.getElementById("rewardDialog")
    document.getElementById("rewardTitle").textContent = `${enemyName} rewards`
    const details = document.getElementById("rewardDetails")
    details.replaceChildren()
    itemNames.forEach(name => {
        const item = huntItemData[name]
        const description = document.createElement("p")
        description.textContent = `${item.name}: ${item.description} ${formatItemStats(item.stats)}`
        details.appendChild(description)
    })
    dialog.showModal()
}

function formatItemStats(stats) {
    return Object.entries(stats).map(([name, value]) => {
        if (name === "dodge") return `${name}: +${Math.round(value * 100)}%`
        return `${name}: +${value}`
    }).join(", ")
}

function renderHunting() {
    const huntList = document.getElementById("huntList")
    huntList.replaceChildren()
    huntEnemyData.filter(isEnemyUnlocked).forEach(enemy => {
        const card = document.createElement("article")
        card.className = "hunt-card"
        const title = document.createElement("div")
        title.className = "hunt-card-title"
        const icon = document.createElement("span")
        icon.className = "hunt-icon"
        icon.setAttribute("aria-hidden", "true")
        icon.textContent = enemy.icon
        const enemyName = document.createElement("span")
        enemyName.textContent = enemy.name
        title.append(icon, enemyName)
        const details = document.createElement("p")
        details.textContent = `HP ${Math.round(enemy.hp * (1 + gameData.realmIndex * 0.25))} · Stage ${enemy.stage}+`
        const drops = document.createElement("p")
        drops.textContent = `Possible drop: ${enemy.drops.join(", ")}`
        const actions = document.createElement("div")
        actions.className = "hunt-actions"
        const huntButton = document.createElement("button")
        huntButton.className = "w3-button"
        huntButton.textContent = "Hunt"
        huntButton.onclick = () => huntEnemy(enemy.name)
        const rewardButton = document.createElement("button")
        rewardButton.className = "w3-button"
        rewardButton.textContent = "Drop details"
        rewardButton.onclick = () => showHuntReward(enemy.drops, enemy.name)
        actions.append(huntButton, rewardButton)
        card.append(title, details, drops, actions)
        huntList.appendChild(card)
    })
}

function renderInventory() {
    const inventoryList = document.getElementById("inventoryList")
    const marketList = document.getElementById("huntMarket")
    inventoryList.replaceChildren()
    marketList.replaceChildren()

    gameData.inventory.forEach(item => {
        const card = document.createElement("article")
        card.className = "inventory-card"
        const title = document.createElement("div")
        title.className = "inventory-card-title"
        title.textContent = item.name
        const description = document.createElement("p")
        description.textContent = `${item.description} ${formatItemStats(item.stats)}`
        const button = document.createElement("button")
        button.className = "w3-button"
        button.textContent = item.equipped ? "Unequip" : "Equip"
        button.onclick = () => toggleEquipItem(item.id)
        card.append(title, description, button)
        inventoryList.appendChild(card)
    })

    Object.values(huntItemData).forEach(item => {
        const card = document.createElement("article")
        card.className = "inventory-card"
        const title = document.createElement("div")
        title.className = "inventory-card-title"
        title.textContent = item.name
        const description = document.createElement("p")
        description.textContent = `${item.description} ${formatItemStats(item.stats)}`
        const button = document.createElement("button")
        button.className = "w3-button"
        button.textContent = `Buy · ${item.price} spirit stones`
        button.dataset.huntPrice = item.price
        button.disabled = gameData.coins < item.price
        button.onclick = () => buyHuntItem(item.name)
        card.append(title, description, button)
        marketList.appendChild(card)
    })
}

function renderLogs() {
    const storyLog = document.getElementById("storyLog")
    const battleLog = document.getElementById("battleLog")
    storyLog.replaceChildren()
    battleLog.replaceChildren()
    gameData.storyLog.forEach(entry => {
        const row = document.createElement("div")
        row.className = "log-entry"
        row.textContent = `Year ${entry.year}: ${entry.message}`
        storyLog.appendChild(row)
    })
    gameData.battleLog.forEach(entry => {
        const row = document.createElement("div")
        row.className = `log-entry battle-${entry.result}`
        row.textContent = `Year ${entry.year}: ${entry.message}`
        battleLog.appendChild(row)
    })
}

function attemptBreakthrough() {
    if (gameData.stage < 12) return
    if (gameData.realmIndex >= cultivationRealms.length - 1) {
        addStoryEntry("You have reached the highest recorded realm; the Dao ahead remains unknowable.")
        return
    }

    if (Math.random() < 0.65) {
        gameData.realmIndex += 1
        gameData.stage = 1
        gameData.qi = 0
        gameData.lifespanBonus += 7
        addStoryEntry(`Tribulation overcome. You broke through to ${cultivationRealms[gameData.realmIndex].name}, stage 1, and gained 7 years of lifespan.`)
    } else {
        gameData.stage = Math.max(1, gameData.stage - 3)
        gameData.qi = 0
        gameData.lifespanPenalty += 3
        addStoryEntry(`Tribulation failed. Your cultivation fell to stage ${gameData.stage}, and your lifespan limit shortened by 3 years.`)
    }
    renderHunting()
    updateUI()
}

function createData(data, baseData) {
    for (key in baseData) {
        var entity = baseData[key]
        createEntity(data, entity)
    }
}

function createEntity(data, entity) {
    if ("income" in entity) {data[entity.name] = new Job(entity)}
    else if ("maxXp" in entity) {data[entity.name] = new Skill(entity)}
    else {data[entity.name] = new Item(entity)}
    data[entity.name].id = "row " + entity.name
}

function createRequiredRow(categoryName) {
    var requiredRow = document.getElementsByClassName("requiredRowTemplate")[0].content.firstElementChild.cloneNode(true)
    requiredRow.classList.add("requiredRow")
    requiredRow.classList.add(removeSpaces(categoryName))
    requiredRow.id = categoryName
    return requiredRow
}

function createHeaderRow(templates, categoryType, categoryName) {
    var headerRow = templates.headerRow.content.firstElementChild.cloneNode(true)
    headerRow.getElementsByClassName("category")[0].textContent = getCultivationCategory(categoryName)
    if (categoryType != itemCategories) {
        headerRow.getElementsByClassName("valueType")[0].textContent =
            categoryType == jobCategories ? "Spirit stones / day" : "Cultivation effect"
    }

    headerRow.style.backgroundColor = headerRowColors[categoryName]
    headerRow.style.color = "#ffffff"
    headerRow.classList.add(removeSpaces(categoryName))
    headerRow.classList.add("headerRow")

    return headerRow
}

function createRow(templates, name, categoryName, categoryType) {
    var row = templates.row.content.firstElementChild.cloneNode(true)
    row.getElementsByClassName("name")[0].textContent = getCultivationName(name)
    row.getElementsByClassName("tooltipText")[0].textContent = getCultivationTooltip(name, categoryType)
    row.id = "row " + name
    if (categoryType != itemCategories) {
        row.getElementsByClassName("progressBar")[0].onclick = function() {setTask(name)}
    } else {
        row.getElementsByClassName("button")[0].onclick = categoryName == "Properties" ? function() {setProperty(name)} : function() {setMisc(name)}
    }

    return row
}

function createAllRows(categoryType, tableId) {
    var templates = {
        headerRow: document.getElementsByClassName(categoryType == itemCategories ? "headerRowItemTemplate" : "headerRowTaskTemplate")[0],
        row: document.getElementsByClassName(categoryType == itemCategories ? "rowItemTemplate" : "rowTaskTemplate")[0],
    }

    var table = document.getElementById(tableId)

    for (categoryName in categoryType) {
        var headerRow = createHeaderRow(templates, categoryType, categoryName)
        table.appendChild(headerRow)

        var category = categoryType[categoryName]
        category.forEach(function(name) {
            var row = createRow(templates, name, categoryName, categoryType)
            table.appendChild(row)
        })

        var requiredRow = createRequiredRow(categoryName)
        table.append(requiredRow)
    }
}

function updateQuickTaskDisplay(taskType) {
    var currentTask = taskType == "job" ? gameData.currentJob : gameData.currentSkill
    var quickTaskDisplayElement = document.getElementById("quickTaskDisplay")
    var progressBar = quickTaskDisplayElement.getElementsByClassName(taskType)[0]
    progressBar.getElementsByClassName("name")[0].textContent = getCultivationName(currentTask.name) + " · " + currentTask.level
    progressBar.getElementsByClassName("progressFill")[0].style.width = currentTask.xp / currentTask.getMaxXp() * 100 + "%"
}

function updateRequiredRows(data, categoryType) {
    var requiredRows = document.getElementsByClassName("requiredRow")
    for (requiredRow of requiredRows) {
        var nextEntity = null
        var category = categoryType[requiredRow.id]
        if (category == null) {continue}
        for (i = 0; i < category.length; i++) {
            var entityName = category[i]
            if (i >= category.length - 1) break
            var requirements = gameData.requirements[entityName]
            if (requirements && i == 0) {
                if (!requirements.isCompleted()) {
                    nextEntity = data[entityName]
                    break
                }
            }

            var nextIndex = i + 1
            if (nextIndex >= category.length) {break}
            var nextEntityName = category[nextIndex]
            nextEntityRequirements = gameData.requirements[nextEntityName]

            if (!nextEntityRequirements.isCompleted()) {
                nextEntity = data[nextEntityName]
                break
            }
        }

        if (nextEntity == null) {
            requiredRow.classList.add("hiddenTask")
        } else {
            requiredRow.classList.remove("hiddenTask")
            var requirementObject = gameData.requirements[nextEntity.name]
            var requirements = requirementObject.requirements

            var coinElement = requiredRow.getElementsByClassName("coins")[0]
            var levelElement = requiredRow.getElementsByClassName("levels")[0]
            var evilElement = requiredRow.getElementsByClassName("evil")[0]

            coinElement.classList.add("hiddenTask")
            levelElement.classList.add("hiddenTask")
            evilElement.classList.add("hiddenTask")

            var finalText = ""
            if (data == gameData.taskData) {
                if (requirementObject instanceof EvilRequirement) {
                    evilElement.classList.remove("hiddenTask")
                    evilElement.textContent = format(requirements[0].requirement) + " demonic qi"
                } else {
                    levelElement.classList.remove("hiddenTask")
                    for (requirement of requirements) {
                        var task = gameData.taskData[requirement.task]
                        if (task.level >= requirement.requirement) continue
                        var text = " " + getCultivationName(requirement.task) + " stage " + format(task.level) + "/" + format(requirement.requirement) + ","
                        finalText += text
                    }
                    finalText = finalText.substring(0, finalText.length - 1)
                    levelElement.textContent = finalText
                }
            } else if (data == gameData.itemData) {
                coinElement.classList.remove("hiddenTask")
                formatCoins(requirements[0].requirement, coinElement)
            }
        }
    }
}

function updateTaskRows() {
    for (key in gameData.taskData) {
        var task = gameData.taskData[key]
        var row = document.getElementById("row " + task.name)
        row.getElementsByClassName("level")[0].textContent = task.level
        row.getElementsByClassName("xpGain")[0].textContent = format(task.getXpGain())
        row.getElementsByClassName("xpLeft")[0].textContent = format(task.getXpLeft())

        var maxLevel = row.getElementsByClassName("maxLevel")[0]
        maxLevel.textContent = task.maxLevel
        gameData.rebirthOneCount > 0 ? maxLevel.classList.remove("hidden") : maxLevel.classList.add("hidden")

        var progressFill = row.getElementsByClassName("progressFill")[0]
        progressFill.style.width = task.xp / task.getMaxXp() * 100 + "%"
        task == gameData.currentJob || task == gameData.currentSkill ? progressFill.classList.add("current") : progressFill.classList.remove("current")

        var valueElement = row.getElementsByClassName("value")[0]
        valueElement.getElementsByClassName("income")[0].style.display = task instanceof Job
        valueElement.getElementsByClassName("effect")[0].style.display = task instanceof Skill

        var skipSkillElement = row.getElementsByClassName("skipSkill")[0]
        skipSkillElement.style.display = task instanceof Skill && autoLearnElement.checked ? "block" : "none"

        if (task instanceof Job) {
            formatCoins(task.getIncome(), valueElement.getElementsByClassName("income")[0])
        } else {
            valueElement.getElementsByClassName("effect")[0].textContent = task.getEffectDescription()
        }
    }
}

function updateItemRows() {
    for (key in gameData.itemData) {
        var item = gameData.itemData[key]
        var row = document.getElementById("row " + item.name)
        var button = row.getElementsByClassName("button")[0]
        button.disabled = gameData.coins < item.getExpense()
        var active = row.getElementsByClassName("active")[0]
        var color = itemCategories["Properties"].includes(item.name) ? headerRowColors["Properties"] : headerRowColors["Misc"]
        active.style.backgroundColor = gameData.currentMisc.includes(item) || item == gameData.currentProperty ? color : "white"
        row.getElementsByClassName("effect")[0].textContent = item.getEffectDescription()
        formatCoins(item.getExpense(), row.getElementsByClassName("expense")[0])
    }
}

function updateHeaderRows(categories) {
    for (categoryName in categories) {
        var className = removeSpaces(categoryName)
        var headerRow = document.getElementsByClassName(className)[0]
        var maxLevelElement = headerRow.getElementsByClassName("maxLevel")[0]
        gameData.rebirthOneCount > 0 ? maxLevelElement.classList.remove("hidden") : maxLevelElement.classList.add("hidden")
        var skipSkillElement = headerRow.getElementsByClassName("skipSkill")[0]
        skipSkillElement.style.display = categories == skillCategories && autoLearnElement.checked ? "block" : "none"
    }
}

function updateText() {
    //Sidebar
    document.getElementById("ageDisplay").textContent = daysToYears(gameData.days)
    document.getElementById("dayDisplay").textContent = getDay()
    document.getElementById("lifespanDisplay").textContent = daysToYears(getLifespan())
    document.getElementById("pauseButton").textContent = gameData.paused ? "Play" : "Pause"

    formatCoins(gameData.coins, document.getElementById("coinDisplay"))
    setSignDisplay()
    formatCoins(getNet(), document.getElementById("netDisplay"))
    formatCoins(getIncome(), document.getElementById("incomeDisplay"))
    formatCoins(getExpense(), document.getElementById("expenseDisplay"))

    document.getElementById("focusDisplay").textContent = "x" + getCultivationFocus().toFixed(1)

    document.getElementById("evilDisplay").textContent = gameData.evil.toFixed(1)
    document.getElementById("evilGainDisplay").textContent = getEvilGain().toFixed(1)

    document.getElementById("timeWarpingDisplay").textContent = "x" + gameData.taskData["Time warping"].getEffect().toFixed(2)
    document.getElementById("timeWarpingButton").textContent = gameData.timeWarpingEnabled ? "Disable warp" : "Enable warp"

    const cultivationProfile = getCultivationProfile()
    document.getElementById("realmName").textContent = cultivationProfile.realm.name
    document.getElementById("qiDisplay").textContent = format(Number(cultivationProfile.qi.toFixed(1)))
    document.getElementById("daoDisplay").textContent = format(cultivationProfile.daoInsight)
    document.getElementById("stageDisplay").textContent = gameData.stage
    document.getElementById("qiRateDisplay").textContent = format(gameData.stage >= 12 ? 0 : getQiPerDay())
    document.getElementById("realmProgress").style.width = cultivationProfile.progress + "%"
    const breakthroughButton = document.getElementById("breakthroughButton")
    breakthroughButton.classList.toggle("hidden", gameData.stage < 12)
    breakthroughButton.disabled = gameData.realmIndex >= cultivationRealms.length - 1
    breakthroughButton.textContent = breakthroughButton.disabled ? "Highest realm reached" : "Attempt breakthrough"

    const attributes = getAttributes()
    document.getElementById("strengthDisplay").textContent = format(attributes.strength)
    document.getElementById("vitalityDisplay").textContent = format(attributes.vitality)
    document.getElementById("dodgeDisplay").textContent = Math.round(attributes.dodge * 100) + "%"
    document.getElementById("statsStrength").textContent = format(attributes.strength)
    document.getElementById("statsVitality").textContent = format(attributes.vitality)
    document.getElementById("statsDodge").textContent = Math.round(attributes.dodge * 100) + "%"
    document.getElementById("healthDisplay").textContent = `${format(attributes.maxHealth)} / ${format(attributes.maxHealth)}`
}

function setSignDisplay() {
    var signDisplay = document.getElementById("signDisplay")
    if (getIncome() > getExpense()) {
        signDisplay.textContent = "+"
        signDisplay.style.color = "green"
    } else if (getExpense() > getIncome()) {
        signDisplay.textContent = "-"
        signDisplay.style.color = "red"
    } else {
        signDisplay.textContent = ""
        signDisplay.style.color = "gray"
    }
}

function getNet() {
    var net = Math.abs(getIncome() - getExpense())
    return net
}

function hideEntities() {
    for (key in gameData.requirements) {
        var requirement = gameData.requirements[key]
        var completed = requirement.isCompleted()
        for (element of requirement.elements) {
            if (completed) {
                element.classList.remove("hidden")
            } else {
                element.classList.add("hidden")
            }
        }
    }
}

function createItemData(baseData) {
    for (var item of baseData) {
        gameData.itemData[item.name] = new Item(item)
        gameData.itemData[item.name].id = "item " + item.name
    }
}

function doCurrentTask(task) {
    const previousLevel = task.level
    task.increaseXp()
    if (task.level > previousLevel) {
        addStoryEntry(`${getCultivationName(task.name)} advanced to stage ${task.level}.`)
    }
    if (task instanceof Job) {
        increaseCoins()
    }
}

function getIncome() {
    var income = 0
    income += gameData.currentJob.getIncome() * getPathStoneMultiplier()
    return income
}

function increaseCoins() {
    var coins = applySpeed(getIncome())
    gameData.coins += coins
}

function daysToYears(days) {
    var years = Math.floor(days / 365)
    return years
}

function getCategoryFromEntityName(categoryType, entityName) {
    for (categoryName in categoryType) {
        var category = categoryType[categoryName]
        if (category.includes(entityName)) {
            return category
        }
    }
}

function getNextEntity(data, categoryType, entityName) {
    var category = getCategoryFromEntityName(categoryType, entityName)
    var nextIndex = category.indexOf(entityName) + 1
    if (nextIndex > category.length - 1) return null
    var nextEntityName = category[nextIndex]
    var nextEntity = data[nextEntityName]
    return nextEntity
}

function autoPromote() {
    if (!autoPromoteElement.checked) return
    var nextEntity = getNextEntity(gameData.taskData, jobCategories, gameData.currentJob.name)
    if (nextEntity == null) return
    var requirement = gameData.requirements[nextEntity.name]
    if (requirement.isCompleted()) gameData.currentJob = nextEntity
}

function checkSkillSkipped(skill) {
    var row = document.getElementById("row " + skill.name)
    var isSkillSkipped = row.getElementsByClassName("checkbox")[0].checked
    return isSkillSkipped
}

function setSkillWithLowestMaxXp() {
    var xpDict = {}

    for (skillName in gameData.taskData) {
        var skill = gameData.taskData[skillName]
        var requirement = gameData.requirements[skillName]
        if (skill instanceof Skill && requirement.isCompleted() && !checkSkillSkipped(skill)) {
            xpDict[skill.name] = skill.level //skill.getMaxXp() / skill.getXpGain()
        }
    }

    if (xpDict == {}) {
        skillWithLowestMaxXp = gameData.taskData["Concentration"]
        return
    }

    var skillName = getKeyOfLowestValueFromDict(xpDict)
    skillWithLowestMaxXp = gameData.taskData[skillName]
}

function getKeyOfLowestValueFromDict(dict) {
    var values = []
    for (key in dict) {
        var value = dict[key]
        values.push(value)
    }

    values.sort(function(a, b){return a - b})

    for (key in dict) {
        var value = dict[key]
        if (value == values[0]) {
            return key
        }
    }
}

function autoLearn() {
    if (!autoLearnElement.checked || !skillWithLowestMaxXp) return
    gameData.currentSkill = skillWithLowestMaxXp
}

function yearsToDays(years) {
    var days = years * 365
    return days
}

function getDay() {
    var day = Math.floor(gameData.days - daysToYears(gameData.days) * 365)
    return day
}

function increaseDays() {
    var increase = applySpeed(1)
    gameData.days += increase
}

function format(number) {

    // what tier? (determines SI symbol)
    var tier = Math.log10(number) / 3 | 0;

    // if zero, we don't need a suffix
    if(tier == 0) return number;

    // get suffix and determine scale
    var suffix = units[tier];
    var scale = Math.pow(10, tier * 3);

    // scale the number
    var scaled = number / scale;

    // format number and add suffix
    return scaled.toFixed(1) + suffix;
}

function formatCoins(coins, element) {
    element.textContent = format(Math.floor(coins)) + " spirit stones"
}

function getTaskElement(taskName) {
    var task = gameData.taskData[taskName]
    var element = document.getElementById(task.id)
    return element
}

function getItemElement(itemName) {
    var item = gameData.itemData[itemName]
    var element = document.getElementById(item.id)
    return element
}

function getElementsByClass(className) {
    var elements = document.getElementsByClassName(removeSpaces(className))
    return elements
}

function setLightDarkMode() {
    var body = document.getElementById("body")
    body.classList.contains("dark") ? body.classList.remove("dark") : body.classList.add("dark")
}

function removeSpaces(string) {
    var string = string.replace(/ /g, "")
    return string
}

function rebirthOne() {
    gameData.rebirthOneCount += 1

    rebirthReset()
}

function rebirthTwo() {
    gameData.rebirthTwoCount += 1
    gameData.evil += getEvilGain()

    rebirthReset()

    for (taskName in gameData.taskData) {
        var task = gameData.taskData[taskName]
        task.maxLevel = 0
    }
}

function rebirthReset() {
    setTab(jobTabButton, "jobs")

    gameData.coins = 0
    gameData.days = 365 * 14
    gameData.currentJob = gameData.taskData["Beggar"]
    gameData.currentSkill = gameData.taskData["Concentration"]
    gameData.currentProperty = gameData.itemData["Homeless"]
    gameData.currentMisc = []
    gameData.qi = 0
    gameData.totalQi = 0
    gameData.stage = 1
    gameData.realmIndex = 0
    gameData.lifespanBonus = 0
    gameData.lifespanPenalty = 0
    gameData.pathUpgrades = {}
    gameData.storyLog = []
    gameData.battleLog = []
    gameData.lastLoggedYear = 14
    addStoryEntry("A new life begins. Your realm, stage, and qi return to the beginning.")

    for (taskName in gameData.taskData) {
        var task = gameData.taskData[taskName]
        if (task.level > task.maxLevel) task.maxLevel = task.level
        task.level = 0
        task.xp = 0
    }

    for (key in gameData.requirements) {
        var requirement = gameData.requirements[key]
        if (requirement.completed && permanentUnlocks.includes(key)) continue
        requirement.completed = false
    }
}

function getLifespan() {
    var immortality = gameData.taskData["Immortality"]
    var superImmortality = gameData.taskData["Super immortality"]
    const ageBonus = gameData.inventory
        .filter(item => item.equipped)
        .reduce((bonus, item) => bonus + (item.stats?.maxAge || 0), 0)
    var lifespan = baseLifespan * immortality.getEffect() * superImmortality.getEffect()
        + yearsToDays(ageBonus + gameData.lifespanBonus - gameData.lifespanPenalty)
    return lifespan
}

function isAlive() {
    var condition = gameData.days < getLifespan()
    var deathText = document.getElementById("deathText")
    if (!condition) {
        gameData.days = getLifespan()
        if (deathText.classList.contains("hidden")) {
            addStoryEntry("Your mortal lifespan has ended. This life cannot progress further.")
        }
        deathText.classList.remove("hidden")
    }
    else {
        deathText.classList.add("hidden")
    }
    return condition
}

function assignMethods() {

    for (key in gameData.taskData) {
        var task = gameData.taskData[key]
        if (Object.hasOwn(jobBaseData, task.name)) {
            task.baseData = jobBaseData[task.name]
            task = Object.assign(new Job(jobBaseData[task.name]), task)

        } else {
            task.baseData = skillBaseData[task.name]
            task = Object.assign(new Skill(skillBaseData[task.name]), task)
        }
        gameData.taskData[key] = task
    }

    for (key in gameData.itemData) {
        var item = gameData.itemData[key]
        item.baseData = itemBaseData[item.name]
        item = Object.assign(new Item(itemBaseData[item.name]), item)
        gameData.itemData[key] = item
    }

    for (key in gameData.requirements) {
        var requirement = gameData.requirements[key]
        if (requirement.type == "task") {
            requirement = Object.assign(new TaskRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "coins") {
            requirement = Object.assign(new CoinRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "age") {
            requirement = Object.assign(new AgeRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "evil") {
            requirement = Object.assign(new EvilRequirement(requirement.elements, requirement.requirements), requirement)
        }

        var tempRequirement = tempData["requirements"][key]
        requirement.elements = tempRequirement.elements
        requirement.requirements = tempRequirement.requirements
        gameData.requirements[key] = requirement
    }

    gameData.currentJob = gameData.taskData[gameData.currentJob.name]
    gameData.currentSkill = gameData.taskData[gameData.currentSkill.name]
    gameData.currentProperty = gameData.itemData[gameData.currentProperty.name]
    var newArray = []
    for (misc of gameData.currentMisc) {
        newArray.push(gameData.itemData[misc.name])
    }
    gameData.currentMisc = newArray
}

function replaceSaveDict(dict, saveDict) {
    for (key in dict) {
        if (!(key in saveDict)) {
            saveDict[key] = dict[key]
        } else if (dict == gameData.requirements) {
            if (saveDict[key].type != tempData["requirements"][key].type) {
                saveDict[key] = tempData["requirements"][key]
            }
        }
    }

    for (key in saveDict) {
        if (!(key in dict)) {
            delete saveDict[key]
        }
    }
}

function openSaveDatabase() {
    if (!saveDatabasePromise) {
        saveDatabasePromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(saveDatabaseName, 1)

            request.onupgradeneeded = () => {
                if (!request.result.objectStoreNames.contains(saveStoreName)) {
                    request.result.createObjectStore(saveStoreName)
                }
            }
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => reject(request.error || new Error("Unable to open the save database."))
        })
        saveDatabasePromise = saveDatabasePromise.catch(error => {
            saveDatabasePromise = undefined
            throw error
        })
    }

    return saveDatabasePromise
}

async function readSavedGameData() {
    const database = await openSaveDatabase()
    const savedData = await new Promise((resolve, reject) => {
        const request = database.transaction(saveStoreName, "readonly")
            .objectStore(saveStoreName)
            .get(saveRecordKey)

        request.onsuccess = () => resolve(request.result ?? null)
        request.onerror = () => reject(request.error || new Error("Unable to read the saved game."))
    })
    if (savedData !== null) return savedData

    return readLegacySavedGameData()
}

async function readLegacySavedGameData() {
    if (typeof indexedDB.databases !== "function") return null

    const databases = await indexedDB.databases()
    if (!databases.some(database => database.name === "progress-knight")) return null

    const legacyDatabase = await new Promise((resolve, reject) => {
        const request = indexedDB.open("progress-knight")
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error || new Error("Unable to open the previous save database."))
    })

    try {
        if (!legacyDatabase.objectStoreNames.contains("game-saves")) return null
        return await new Promise((resolve, reject) => {
            const request = legacyDatabase.transaction("game-saves", "readonly")
                .objectStore("game-saves")
                .get("current")

            request.onsuccess = () => resolve(request.result ?? null)
            request.onerror = () => reject(request.error || new Error("Unable to read the previous save."))
        })
    } finally {
        legacyDatabase.close()
    }
}

async function writeSavedGameData(saveData) {
    const database = await openSaveDatabase()
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(saveStoreName, "readwrite")
        transaction.objectStore(saveStoreName).put(encodeSaveCode(saveData), saveRecordKey)
        transaction.oncomplete = resolve
        transaction.onerror = () => reject(transaction.error || new Error("Unable to write the saved game."))
        transaction.onabort = () => reject(transaction.error || new Error("The save transaction was aborted."))
    })
}

async function deleteSavedGameData() {
    const database = await openSaveDatabase()
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(saveStoreName, "readwrite")
        transaction.objectStore(saveStoreName).delete(saveRecordKey)
        transaction.oncomplete = resolve
        transaction.onerror = () => reject(transaction.error || new Error("Unable to reset the saved game."))
        transaction.onabort = () => reject(transaction.error || new Error("The reset transaction was aborted."))
    })
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

function validateGameSave(data) {
    if (!isRecord(data) || !isRecord(data.taskData) || !isRecord(data.itemData)) {
        throw new Error("This is not a valid cultivation save state.")
    }
    if (!isRecord(data.requirements)) {
        throw new Error("The save is missing its unlock data.")
    }
    for (const [name, requirement] of Object.entries(data.requirements)) {
        if (!isRecord(requirement) || typeof requirement.completed !== "boolean"
            || !["task", "coins", "age", "evil"].includes(requirement.type)) {
            throw new Error(`The save has invalid unlock data for ${name}.`)
        }
    }

    for (const field of ["coins", "days", "evil", "rebirthOneCount", "rebirthTwoCount"]) {
        if (!Number.isFinite(data[field])) {
            throw new Error(`The save has an invalid ${field} value.`)
        }
    }
    for (const field of ["paused", "timeWarpingEnabled"]) {
        if (typeof data[field] !== "boolean") {
            throw new Error(`The save has an invalid ${field} setting.`)
        }
        for (const field of ["qi", "totalQi", "lifespanBonus", "lifespanPenalty", "huntCount"]) {
            if (field in data && (!Number.isFinite(data[field]) || data[field] < 0)) {
                throw new Error(`The save has an invalid ${field} value.`)
            }
        }
        for (const [field, minimum, maximum] of [
            ["stage", 1, 12],
            ["realmIndex", 0, cultivationRealms.length - 1],
        ]) {
            if (field in data && (!Number.isInteger(data[field]) || data[field] < minimum || data[field] > maximum)) {
                throw new Error(`The save has an invalid ${field} value.`)
            }
        }
        const attributeNames = ["strength", "vitality", "dodge", "maxAge"]
        if ("inventory" in data && (!Array.isArray(data.inventory) || data.inventory.some(item =>
            !isRecord(item) || !Object.hasOwn(huntItemData, item.name)
            || typeof item.id !== "string" || typeof item.equipped !== "boolean"
            || !isRecord(item.stats) || typeof item.description !== "string"
            || Object.entries(item.stats).some(([name, value]) => !attributeNames.includes(name) || !Number.isFinite(value))))) {
            throw new Error("The save has invalid inventory data.")
        }
        if ("pathUpgrades" in data && (!isRecord(data.pathUpgrades) || Object.entries(data.pathUpgrades).some(([name, unlocked]) =>
            !pathUpgrades.some(upgrade => upgrade.name === name) || typeof unlocked !== "boolean"))) {
            throw new Error("The save has invalid Path data.")
        }
        for (const field of ["storyLog", "battleLog"]) {
            if (field in data && (!Array.isArray(data[field]) || data[field].some(entry =>
                !isRecord(entry) || !Number.isFinite(entry.year) || typeof entry.message !== "string"))) {
                throw new Error(`The save has invalid ${field} entries.`)
            }
        }
        if ("battleLog" in data && data.battleLog.some(entry =>
            !["victory", "defeat"].includes(entry.result)
            || !(entry.item === null || typeof entry.item === "string"))) {
            throw new Error("The save has invalid battle results.")
        }
    }

    for (const [name, task] of Object.entries(data.taskData)) {
        if (!isRecord(task) || task.name !== name
            || !(Object.hasOwn(jobBaseData, name) || Object.hasOwn(skillBaseData, name))) {
            throw new Error("The save contains an unknown job or skill.")
        }
        for (const field of ["level", "maxLevel", "xp"]) {
            if (!Number.isFinite(task[field])) {
                throw new Error(`The save has invalid ${field} data for ${name}.`)
            }
        }
    }
    for (const [name, item] of Object.entries(data.itemData)) {
        if (!isRecord(item) || item.name !== name || !Object.hasOwn(itemBaseData, name)) {
            throw new Error("The save contains an unknown shop item.")
        }
    }

    const currentTaskNames = [
        data.currentJob && data.currentJob.name,
        data.currentSkill && data.currentSkill.name,
    ]
    if (!currentTaskNames[0] || !Object.hasOwn(jobBaseData, currentTaskNames[0])
        || !currentTaskNames[1] || !Object.hasOwn(skillBaseData, currentTaskNames[1])) {
        throw new Error("The save has an invalid current job or skill.")
    }
    if (!data.currentProperty || !Object.hasOwn(itemBaseData, data.currentProperty.name)
        || !Array.isArray(data.currentMisc)
        || data.currentMisc.some(item => !item || !Object.hasOwn(itemBaseData, item.name))) {
        throw new Error("The save has invalid equipped items.")
    }
}

function serializeGameData() {
    const saveData = JSON.parse(JSON.stringify(gameData))
    for (const requirement of Object.values(saveData.requirements || {})) {
        delete requirement.elements
    }
    return saveData
}

function encodeSaveCode(saveData) {
    const envelope = {
        format: saveFormatName,
        version: saveFormatVersion,
        data: saveData,
    }
    const bytes = new TextEncoder().encode(JSON.stringify(envelope))
    let binary = ""
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
    }
    return btoa(binary)
}

function decodeSaveCode(saveCode) {
    if (typeof saveCode !== "string" || !saveCode.trim()) {
        throw new Error("Paste a Base64 save code first.")
    }

    const base64 = saveCode.replace(/\s/g, "")
    let decoded
    try {
        const binary = atob(base64)
        const bytes = Uint8Array.from(binary, character => character.charCodeAt(0))
        decoded = JSON.parse(new TextDecoder().decode(bytes))
    } catch (error) {
        throw new Error("This is not a valid Base64-encoded JSON save code.")
    }

    if (isRecord(decoded) && decoded.format === saveFormatName) {
        if (decoded.version !== saveFormatVersion) {
            throw new Error(`Unsupported save format version: ${decoded.version}.`)
        }
        validateGameSave(decoded.data)
        return decoded.data
    }

    validateGameSave(decoded)
    return decoded
}

function setSaveStatus(message, isError = false) {
    const status = document.getElementById("saveStatus")
    status.textContent = message
    status.classList.toggle("error", isError)
}

function reportSaveError(action, error) {
    console.error(`Cultivation Chronicles could not ${action}:`, error)
    setSaveStatus(`Save error: ${error.message || "An unexpected storage error occurred."}`, true)
}

function restoreGameData(savedGameData) {
    const needsYearMigration = !Number.isFinite(savedGameData.lastLoggedYear)
    replaceSaveDict(gameData, savedGameData)
    replaceSaveDict(gameData.requirements, savedGameData.requirements)
    replaceSaveDict(gameData.taskData, savedGameData.taskData)
    replaceSaveDict(gameData.itemData, savedGameData.itemData)
    gameData = savedGameData
    if (needsYearMigration) gameData.lastLoggedYear = daysToYears(gameData.days)
    assignMethods()
}

async function saveGameData() {
    if (saveBlocked) return

    try {
        await writeSavedGameData(serializeGameData())
        setSaveStatus("Saved in this browser.")
    } catch (error) {
        reportSaveError("save your game", error)
    }
}

async function loadGameData() {
    try {
        const savedGameData = await readSavedGameData()
        if (savedGameData === null) {
            assignMethods()
            setSaveStatus("New game. Progress autosaves in this browser.")
            return
        }

        let parsedGameData
        if (typeof savedGameData === "string" && savedGameData.trimStart().startsWith("{")) {
            parsedGameData = JSON.parse(savedGameData)
        } else {
            parsedGameData = decodeSaveCode(savedGameData)
        }
        validateGameSave(parsedGameData)
        restoreGameData(parsedGameData)
        if (typeof savedGameData === "string" && savedGameData.trimStart().startsWith("{")) {
            await writeSavedGameData(serializeGameData())
        }
        setSaveStatus("Save loaded from this browser.")
    } catch (error) {
        saveBlocked = true
        assignMethods()
        reportSaveError("load the saved game; import a valid save or reset the game to continue saving", error)
    }
}

function updateUI() {
    updateTaskRows()
    updateItemRows()
    updateRequiredRows(gameData.taskData, jobCategories)
    updateRequiredRows(gameData.taskData, skillCategories)
    updateRequiredRows(gameData.itemData, itemCategories)
    updateHeaderRows(jobCategories)
    updateHeaderRows(skillCategories)
    updateQuickTaskDisplay("job")
    updateQuickTaskDisplay("skill")
    hideEntities()
    updateText()
    updateMarketButtonStates()
}

function updateYearlyChronicle() {
    const currentYear = daysToYears(gameData.days)
    let addedEntry = false
    while (gameData.lastLoggedYear < currentYear) {
        gameData.lastLoggedYear += 1
        addStoryEntry(`You continue your cultivation journey in ${cultivationRealms[gameData.realmIndex].name}, stage ${gameData.stage}.`, false)
        addedEntry = true
    }
    if (addedEntry) renderLogs()
}

function update() {
    increaseDays()
    updateYearlyChronicle()
    gainCultivationQi()
    autoPromote()
    autoLearn()
    doCurrentTask(gameData.currentJob)
    doCurrentTask(gameData.currentSkill)
    applyExpenses()
    if (performance.now() - lastUiUpdate >= 100) {
        lastUiUpdate = performance.now()
        updateUI()
    }
}

async function resetGameData() {
    const previousSaveBlocked = saveBlocked
    saveBlocked = true
    try {
        await deleteSavedGameData()
        location.reload()
    } catch (error) {
        saveBlocked = previousSaveBlocked
        reportSaveError("reset your game", error)
    }
}

async function importGameData() {
    const previousSaveBlocked = saveBlocked
    try {
        const importedGameData = decodeSaveCode(document.getElementById("saveCode").value)
        saveBlocked = true
        await writeSavedGameData(importedGameData)
        setSaveStatus("Save code imported. Reloading…")
        location.reload()
    } catch (error) {
        saveBlocked = previousSaveBlocked
        reportSaveError("import this save code", error)
    }
}

async function exportGameData() {
    try {
        const saveCode = encodeSaveCode(serializeGameData())
        document.getElementById("saveCode").value = saveCode
        await writeSavedGameData(serializeGameData())
        setSaveStatus("Base64 save code generated. Copy it to keep a backup.")
    } catch (error) {
        reportSaveError("export your game", error)
    }
}

async function copySaveCode() {
    try {
        const saveCodeElement = document.getElementById("saveCode")
        if (!saveCodeElement.value) await exportGameData()
        if (!saveCodeElement.value) return
        await navigator.clipboard.writeText(saveCodeElement.value)
        setSaveStatus("Save code copied to clipboard.")
    } catch (error) {
        reportSaveError("copy your save code", error)
    }
}

async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            if (!document.documentElement.requestFullscreen) {
                throw new Error("Fullscreen is unavailable in this browser; the layout will still fit the screen.")
            }
            await document.documentElement.requestFullscreen()
            if (screen.orientation?.lock) {
                try {
                    await screen.orientation.lock("landscape")
                } catch {
                    setSaveStatus("Fullscreen enabled. The cultivation view is fitted to your screen.")
                }
            }
        } else {
            await document.exitFullscreen()
            screen.orientation?.unlock?.()
        }
        document.querySelector("[onclick='toggleFullscreen()']").textContent =
            document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen / fit screen"
    } catch (error) {
        reportSaveError("change display mode", error)
    }
}

//Init

createAllRows(jobCategories, "jobTable")
createAllRows(skillCategories, "skillTable")
createAllRows(itemCategories, "itemTable")

createData(gameData.taskData, jobBaseData)
createData(gameData.taskData, skillBaseData)
createData(gameData.itemData, itemBaseData)

gameData.currentJob = gameData.taskData["Beggar"]
gameData.currentSkill = gameData.taskData["Concentration"]
gameData.currentProperty = gameData.itemData["Homeless"]
gameData.currentMisc = []

gameData.requirements = {
    //Other
    "The Arcane Association": new TaskRequirement(getElementsByClass("The Arcane Association"), [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Dark magic": new EvilRequirement(getElementsByClass("Dark magic"), [{requirement: 1}]),
    "Shop": new CoinRequirement([document.getElementById("shopTabButton")], [{requirement: gameData.itemData["Tent"].getExpense() * 50}]),
    "Rebirth tab": new AgeRequirement([document.getElementById("rebirthTabButton")], [{requirement: 25}]),
    "Rebirth note 1": new AgeRequirement([document.getElementById("rebirthNote1")], [{requirement: 45}]),
    "Rebirth note 2": new AgeRequirement([document.getElementById("rebirthNote2")], [{requirement: 65}]),
    "Rebirth note 3": new AgeRequirement([document.getElementById("rebirthNote3")], [{requirement: 200}]),
    "Evil info": new EvilRequirement([document.getElementById("evilInfo")], [{requirement: 1}]),
    "Time warping info": new TaskRequirement([document.getElementById("timeWarping")], [{task: "Mage", requirement: 10}]),
    "Automation": new AgeRequirement([document.getElementById("automation")], [{requirement: 20}]),
    "Quick task display": new AgeRequirement([document.getElementById("quickTaskDisplay")], [{requirement: 20}]),

    //Common work
    "Beggar": new TaskRequirement([getTaskElement("Beggar")], []),
    "Farmer": new TaskRequirement([getTaskElement("Farmer")], [{task: "Beggar", requirement: 10}]),
    "Fisherman": new TaskRequirement([getTaskElement("Fisherman")], [{task: "Farmer", requirement: 10}]),
    "Miner": new TaskRequirement([getTaskElement("Miner")], [{task: "Strength", requirement: 10}, {task: "Fisherman", requirement: 10}]),
    "Blacksmith": new TaskRequirement([getTaskElement("Blacksmith")], [{task: "Strength", requirement: 30}, {task: "Miner", requirement: 10}]),
    "Merchant": new TaskRequirement([getTaskElement("Merchant")], [{task: "Bargaining", requirement: 50}, {task: "Blacksmith", requirement: 10}]),

    //Military
    "Squire": new TaskRequirement([getTaskElement("Squire")], [{task: "Strength", requirement: 5}]),
    "Footman": new TaskRequirement([getTaskElement("Footman")], [{task: "Strength", requirement: 20}, {task: "Squire", requirement: 10}]),
    "Veteran footman": new TaskRequirement([getTaskElement("Veteran footman")], [{task: "Battle tactics", requirement: 40}, {task: "Footman", requirement: 10}]),
    "Knight": new TaskRequirement([getTaskElement("Knight")], [{task: "Strength", requirement: 100}, {task: "Veteran footman", requirement: 10}]),
    "Veteran knight": new TaskRequirement([getTaskElement("Veteran knight")], [{task: "Battle tactics", requirement: 150}, {task: "Knight", requirement: 10}]),
    "Elite knight": new TaskRequirement([getTaskElement("Elite knight")], [{task: "Strength", requirement: 300}, {task: "Veteran knight", requirement: 10}]),
    "Holy knight": new TaskRequirement([getTaskElement("Holy knight")], [{task: "Mana control", requirement: 500}, {task: "Elite knight", requirement: 10}]),
    "Legendary knight": new TaskRequirement([getTaskElement("Legendary knight")], [{task: "Mana control", requirement: 1000}, {task: "Battle tactics", requirement: 1000}, {task: "Holy knight", requirement: 10}]),

    //The Arcane Association
    "Student": new TaskRequirement([getTaskElement("Student")], [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Apprentice mage": new TaskRequirement([getTaskElement("Apprentice mage")], [{task: "Mana control", requirement: 400}, {task: "Student", requirement: 10}]),
    "Mage": new TaskRequirement([getTaskElement("Mage")], [{task: "Mana control", requirement: 700}, {task: "Apprentice mage", requirement: 10}]),
    "Wizard": new TaskRequirement([getTaskElement("Wizard")], [{task: "Mana control", requirement: 1000}, {task: "Mage", requirement: 10}]),
    "Master wizard": new TaskRequirement([getTaskElement("Master wizard")], [{task: "Mana control", requirement: 1500}, {task: "Wizard", requirement: 10}]),
    "Chairman": new TaskRequirement([getTaskElement("Chairman")], [{task: "Mana control", requirement: 2000}, {task: "Master wizard", requirement: 10}]),

    //Fundamentals
    "Concentration": new TaskRequirement([getTaskElement("Concentration")], []),
    "Productivity": new TaskRequirement([getTaskElement("Productivity")], [{task: "Concentration", requirement: 5}]),
    "Bargaining": new TaskRequirement([getTaskElement("Bargaining")], [{task: "Concentration", requirement: 20}]),
    "Meditation": new TaskRequirement([getTaskElement("Meditation")], [{task: "Concentration", requirement: 30}, {task: "Productivity", requirement: 20}]),

    //Combat
    "Strength": new TaskRequirement([getTaskElement("Strength")], []),
    "Battle tactics": new TaskRequirement([getTaskElement("Battle tactics")], [{task: "Concentration", requirement: 20}]),
    "Muscle memory": new TaskRequirement([getTaskElement("Muscle memory")], [{task: "Concentration", requirement: 30}, {task: "Strength", requirement: 30}]),

    //Magic
    "Mana control": new TaskRequirement([getTaskElement("Mana control")], [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Immortality": new TaskRequirement([getTaskElement("Immortality")], [{task: "Apprentice mage", requirement: 10}]),
    "Time warping": new TaskRequirement([getTaskElement("Time warping")], [{task: "Mage", requirement: 10}]),
    "Super immortality": new TaskRequirement([getTaskElement("Super immortality")], [{task: "Chairman", requirement: 1000}]),

    //Dark magic
    "Dark influence": new EvilRequirement([getTaskElement("Dark influence")], [{requirement: 1}]),
    "Evil control": new EvilRequirement([getTaskElement("Evil control")], [{requirement: 1}]),
    "Intimidation": new EvilRequirement([getTaskElement("Intimidation")], [{requirement: 1}]),
    "Demon training": new EvilRequirement([getTaskElement("Demon training")], [{requirement: 25}]),
    "Blood meditation": new EvilRequirement([getTaskElement("Blood meditation")], [{requirement: 75}]),
    "Demon's wealth": new EvilRequirement([getTaskElement("Demon's wealth")], [{requirement: 500}]),

    //Properties
    "Homeless": new CoinRequirement([getItemElement("Homeless")], [{requirement: 0}]),
    "Tent": new CoinRequirement([getItemElement("Tent")], [{requirement: 0}]),
    "Wooden hut": new CoinRequirement([getItemElement("Wooden hut")], [{requirement: gameData.itemData["Wooden hut"].getExpense() * 100}]),
    "Cottage": new CoinRequirement([getItemElement("Cottage")], [{requirement: gameData.itemData["Cottage"].getExpense() * 100}]),
    "House": new CoinRequirement([getItemElement("House")], [{requirement: gameData.itemData["House"].getExpense() * 100}]),
    "Large house": new CoinRequirement([getItemElement("Large house")], [{requirement: gameData.itemData["Large house"].getExpense() * 100}]),
    "Small palace": new CoinRequirement([getItemElement("Small palace")], [{requirement: gameData.itemData["Small palace"].getExpense() * 100}]),
    "Grand palace": new CoinRequirement([getItemElement("Grand palace")], [{requirement: gameData.itemData["Grand palace"].getExpense() * 100}]),

    //Misc
    "Book": new CoinRequirement([getItemElement("Book")], [{requirement: 0}]),
    "Dumbbells": new CoinRequirement([getItemElement("Dumbbells")], [{requirement: gameData.itemData["Dumbbells"].getExpense() * 100}]),
    "Personal squire": new CoinRequirement([getItemElement("Personal squire")], [{requirement: gameData.itemData["Personal squire"].getExpense() * 100}]),
    "Steel longsword": new CoinRequirement([getItemElement("Steel longsword")], [{requirement: gameData.itemData["Steel longsword"].getExpense() * 100}]),
    "Butler": new CoinRequirement([getItemElement("Butler")], [{requirement: gameData.itemData["Butler"].getExpense() * 100}]),
    "Sapphire charm": new CoinRequirement([getItemElement("Sapphire charm")], [{requirement: gameData.itemData["Sapphire charm"].getExpense() * 100}]),
    "Study desk": new CoinRequirement([getItemElement("Study desk")], [{requirement: gameData.itemData["Study desk"].getExpense() * 100}]),
    "Library": new CoinRequirement([getItemElement("Library")], [{requirement: gameData.itemData["Library"].getExpense() * 100}]),
}

tempData["requirements"] = {}
for (key in gameData.requirements) {
    var requirement = gameData.requirements[key]
    tempData["requirements"][key] = requirement
}

async function initializeGame() {
    await loadGameData()
    setCustomEffects()
    addMultipliers()
    setTab(jobTabButton, "jobs")
    renderHunting()
    renderInventory()
    renderPathUpgrades()
    renderLogs()
    update()
    setInterval(update, 1000 / updateSpeed)
    setInterval(saveGameData, 3000)
    setInterval(setSkillWithLowestMaxXp, 1000)
}

initializeGame().catch(error => reportSaveError("start the game", error))