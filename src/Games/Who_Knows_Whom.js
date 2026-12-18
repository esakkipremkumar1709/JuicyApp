import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Tooltip,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import ReplayIcon from '@mui/icons-material/Replay';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PsychologyIcon from '@mui/icons-material/Psychology';
import StarsIcon from '@mui/icons-material/Stars';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SmartToyIcon from '@mui/icons-material/SmartToy';

// ============================================================================
//  WHO KNOWS WHOM? 3D - LIVE HEAD-TO-HEAD COMPATIBILITY & BUDDY QUIZ
//  - 100 Curated, Non-Repeating Questions across 10 Fun Categories
//  - Real-time 2-Player Head-to-Head Live Game via gameData & onSendGameMessage
//  - Alternating Subject/Target & Guesser mechanic:
//      * Round 1: Target = P1 (Answers about self), Guesser = P2 (Predicts P1)
//      * Round 2: Target = P2 (Answers about self), Guesser = P1 (Predicts P2)
//  - Non-repeatable random question selection method (tracks usedQuestionIds)
//  - Live synchronous locks, timer countdown, and thrilling reveal animations
//  - Real-time Compatibility Meter (% match) & end-game Soulmate/Bestie rank
//  - Built-in Solo Practice / Bot Mode for single-player arcade testing
//  - Web Audio API synthesizer for rich sound effects (no external audio assets)
// ============================================================================

const TOTAL_ROUNDS = 6;
const QUESTION_TIME_LIMIT = 25; // seconds per question

// ============================================================================
//  100 CURATED QUESTIONS BANK (NON-REPEATING)
// ============================================================================
export const QUESTIONS_BANK = [
  // Category 1: Daily Habits & Morning Vibe
  {
    id: 1,
    category: 'Daily Habits ☕',
    text: 'What is {target}\'s go-to morning beverage to kickstart the day?',
    options: ['Strong Black Coffee ☕', 'Iced Latte or Cappuccino 🧋', 'Hot Chai or Herbal Tea 🍵', 'Fresh Fruit Juice or Water 🥤']
  },
  {
    id: 2,
    category: 'Daily Habits ☕',
    text: 'When the morning alarm rings, how does {target} react?',
    options: ['Jumps out of bed immediately ⚡', 'Hits snooze at least 3 times 😴', 'Scrolls phone in bed for 20 mins 📱', 'Sets 10 alarms 5 minutes apart ⏰']
  },
  {
    id: 3,
    category: 'Daily Habits ☕',
    text: 'What is {target}\'s natural sleep schedule?',
    options: ['Total Night Owl (awake past 2 AM) 🦉', 'Early Bird (up with the sunrise) 🌅', 'Random chaos (changes every day) 🌀', 'Strict 8-hours beauty sleeper 💤']
  },
  {
    id: 4,
    category: 'Daily Habits ☕',
    text: 'How does {target}\'s smartphone battery look on an average day?',
    options: ['Living dangerously under 15% 🪫', 'Obsessively charged at 90%+ 🔋', 'Always plugged into a power bank 🔌', 'Never checked until it dies 💀']
  },
  {
    id: 5,
    category: 'Daily Habits ☕',
    text: 'How does {target} handle unread phone notifications and emails?',
    options: ['Zero unread — cleared obsessively ✨', 'Thousands of unread red badges 🔴', 'Only answers favorite people 💬', 'Puts phone on Do Not Disturb 🔕']
  },
  {
    id: 6,
    category: 'Daily Habits ☕',
    text: 'What is {target}\'s bedroom closet or wardrobe vibe?',
    options: ['Color-coordinated and tidy 👔', 'Organized chaos (looks messy but knows where everything is) 🧺', 'Floordrobe (clothes on the chair) 🪑', 'Minimalist capsule wardrobe 👕']
  },
  {
    id: 7,
    category: 'Daily Habits ☕',
    text: 'How does {target} commute or travel around town?',
    options: ['Cruising with favorite playlist blasting 🚗', 'Subway / Public transit people-watching 🚇', 'Walking or cycling with headphones 🚲', 'Booking a cab for maximum comfort 🚕']
  },
  {
    id: 8,
    category: 'Daily Habits ☕',
    text: 'What does {target} do during an unexpected free afternoon?',
    options: ['Deep nap or cozy bed rot 🛌', 'Binge-watching a trending series 📺', 'Exploring outdoors or shopping 🛍️', 'Working on a creative hobby or workout 🎨']
  },
  {
    id: 9,
    category: 'Daily Habits ☕',
    text: 'How does {target} take notes or remember important to-dos?',
    options: ['Aesthetic digital notes / Notion app 📝', 'Sticky notes and physical notebooks 📒', 'Relies 100% on pure memory 🧠', 'Texts themselves or asks friends to remind them 📲']
  },
  {
    id: 10,
    category: 'Daily Habits ☕',
    text: 'What is {target}\'s relationship with skincare or daily grooming?',
    options: ['10-step glowing routine every night 🧖', 'Wash face with water and good to go 🧼', 'Basic moisturizer + sunscreen 🧴', 'Only dresses up for big events 💄']
  },

  // Category 2: Food & Flavors
  {
    id: 11,
    category: 'Food & Flavors 🍕',
    text: 'What is {target}\'s ultimate late-night comfort craving?',
    options: ['Cheesy Pizza or Burgers 🍕', 'Spicy Noodles / Ramen 🍜', 'Ice Cream or Chocolate Dessert 🍨', 'Salty Crispy Fries or Nachos 🍟']
  },
  {
    id: 12,
    category: 'Food & Flavors 🍕',
    text: 'How does {target} handle fiery spicy food?',
    options: ['Can eat raw chilies without flinching 🔥', 'Loves spicy but keeps water nearby 💧', 'Mild only, spice hurts! 🥛', 'Zero spice, completely sweet tooth 🍯']
  },
  {
    id: 13,
    category: 'Food & Flavors 🍕',
    text: 'What is {target}\'s cooking skill level in the kitchen?',
    options: ['Masterchef culinary wizard 🍳', 'Solid home cook (follow recipes well) 🥗', 'Can make eggs, instant noodles, and toast 🥪', 'Could burn boiling water / delivery only 📦']
  },
  {
    id: 14,
    category: 'Food & Flavors 🍕',
    text: 'When ordering at a restaurant, what is {target}\'s habit?',
    options: ['Orders the exact same favorite dish every time 🍽️', 'Tries the weirdest or newest item on the menu 🌮', 'Asks the waiter for recommendations 👨‍🍳', 'Takes 20 minutes to decide ⏳']
  },
  {
    id: 15,
    category: 'Food & Flavors 🍕',
    text: 'Which dessert would {target} pick without hesitation?',
    options: ['Warm Molten Chocolate Lava Cake 🍫', 'Creamy New York Cheesecake 🍰', 'Fruity Gelato or Mango Sorbet 🍧', 'Warm Cinnamon Churros or Donuts 🍩']
  },
  {
    id: 16,
    category: 'Food & Flavors 🍕',
    text: 'What is {target}\'s controversial opinion on pizza toppings?',
    options: ['Pineapple belongs on pizza! 🍍', 'Pineapple on pizza is a crime! 🚫', 'Extra jalapeños & hot sauce only 🌶️', 'Pure Margherita cheese purist 🧀']
  },
  {
    id: 17,
    category: 'Food & Flavors 🍕',
    text: 'If {target} could only eat one cuisine for the rest of their life?',
    options: ['Italian (Pasta, Pizza, Risotto) 🍝', 'Asian (Sushi, Dim Sum, Noodles) 🍱', 'Mexican (Tacos, Burritos, Guac) 🌮', 'Rich Indian / Mediterranean curries 🍛']
  },
  {
    id: 18,
    category: 'Food & Flavors 🍕',
    text: 'How does {target} feel about street food versus fine dining?',
    options: ['Loves buzzing night markets & street carts 🍢', 'Prefers candlelit fancy fine dining 🍷', 'Cozy family-style neighborhood cafes ☕', 'Whatever is fastest and closest 🏃']
  },
  {
    id: 19,
    category: 'Food & Flavors 🍕',
    text: 'What is {target}\'s favorite dipping sauce for French fries?',
    options: ['Classic Tomato Ketchup 🍅', 'Garlic Mayo / Aioli 🧄', 'Spicy BBQ or Honey Mustard 🍯', 'Cheesy Queso dip 🧀']
  },
  {
    id: 20,
    category: 'Food & Flavors 🍕',
    text: 'What is {target}\'s snack style during a 2-hour movie?',
    options: ['Finishes the whole popcorn before movie starts 🍿', 'Sweet candy / sour gummy worms 🍬', 'Nachos with extra jalapeños & cheese 🧀', 'Doesn\'t snack, just watches intently 🎬']
  },

  // Category 3: Travel & Wanderlust
  {
    id: 21,
    category: 'Travel & Adventure ✈️',
    text: 'What is {target}\'s dream vacation style?',
    options: ['Sunny tropical beach & cabana cocktails 🏖️', 'Vibrant neon city exploration & shopping 🏙️', 'Snowy mountain cabin & fireplace 🏔️', 'Ancient historic ruins & cultural tours 🏛️']
  },
  {
    id: 22,
    category: 'Travel & Adventure ✈️',
    text: 'How does {target} pack a suitcase for a 3-day trip?',
    options: ['Packs 10 outfits just in case 🧳', 'Light backpack only, absolute minimalist 🎒', 'Packs 1 hour before leaving for airport 🏃', 'Color-coded packing cubes & checklist 📋']
  },
  {
    id: 23,
    category: 'Travel & Adventure ✈️',
    text: 'On an airplane, which seat does {target} always pick?',
    options: ['Window seat for the views 🪟', 'Aisle seat for quick bathroom access 🚶', 'Middle seat (as long as traveling with friends) 🤝', 'First class or doesn\'t care ✈️']
  },
  {
    id: 24,
    category: 'Travel & Adventure ✈️',
    text: 'If {target} got lost in an unfamiliar city, what would they do?',
    options: ['Open Google Maps immediately 📍', 'Wander around happily exploring hidden spots 🚶', 'Ask a friendly local for directions 🗣️', 'Panic slightly and call a cab 🚕']
  },
  {
    id: 25,
    category: 'Travel & Adventure ✈️',
    text: 'What is {target}\'s dream bucket-list destination?',
    options: ['Northern Lights in Iceland / Norway 🌌', 'Cherry blossoms in Kyoto, Japan 🌸', 'Safari in the Serengeti, Africa 🦁', 'Overwater bungalow in the Maldives 🏝️']
  },
  {
    id: 26,
    category: 'Travel & Adventure ✈️',
    text: 'What is {target}\'s role on an epic road trip?',
    options: ['The Master DJ controlling the AUX cord 🎵', 'The Pilot driving the whole way 🚗', 'The Snack Master & Chief Navigator 🗺️', 'Sleeping peacefully in the passenger seat 💤']
  },
  {
    id: 27,
    category: 'Travel & Adventure ✈️',
    text: 'How does {target} plan their travel itinerary?',
    options: ['Hour-by-hour spreadsheet with reservations 📅', 'General list of 3 spots, rest is spontaneous 🌊', 'Zero plans, goes with the local flow 🍃', 'Follows TikTok & Instagram viral spots 📸']
  },
  {
    id: 28,
    category: 'Travel & Adventure ✈️',
    text: 'What souvenir is {target} most likely to bring home from a trip?',
    options: ['Local snacks and sweets 🍫', 'Fridge magnet or cute postcard 🏷️', 'Handcrafted jewelry or vintage clothing 💍', 'Thousands of photos and videos 📱']
  },
  {
    id: 29,
    category: 'Travel & Adventure ✈️',
    text: 'Which adventurous activity would {target} actually try?',
    options: ['Skydiving or Bungee Jumping 🪂', 'Scuba diving with sea turtles 🐢', 'Zip-lining through a rainforest canopy 🌴', 'None of these, safe on solid ground! ☕']
  },
  {
    id: 30,
    category: 'Travel & Adventure ✈️',
    text: 'What is {target}\'s ideal vacation weather?',
    options: ['Warm sunny 25°C / 77°F breeze ☀️', 'Crisp chilly autumn air with a sweater 🍂', 'Misty cozy rain with hot cocoa 🌧️', 'Tropical heat as long as there\'s a pool 🏊']
  },

  // Category 4: Entertainment & Pop Culture
  {
    id: 31,
    category: 'Entertainment 🎬',
    text: 'What genre of movies or shows does {target} enjoy most?',
    options: ['Mind-bending Sci-Fi & Psychological Thrillers 🚀', 'Feel-good Comedy or Rom-Com 💕', 'High-octane Action & Superhero blockbusters 💥', 'Dark True Crime documentaries 🕵️']
  },
  {
    id: 32,
    category: 'Entertainment 🎬',
    text: 'When {target} finds a great new show, how do they watch it?',
    options: ['Binges all 10 episodes in one single night 🍿', 'Savor one episode per week patiently 🧘', 'Starts 5 different shows and finishes none 🔄', 'Watches while multitasking on phone 📱']
  },
  {
    id: 33,
    category: 'Entertainment 🎬',
    text: 'What music genre dominates {target}\'s Spotify Wrapped?',
    options: ['Pop & Viral Hits 🎤', 'Hip-Hop, Rap & R&B 🎧', 'Indie, Acoustic & Lo-fi 🎸', 'EDM, Dance & Upbeat Club Beats 🪩']
  },
  {
    id: 34,
    category: 'Entertainment 🎬',
    text: 'At a karaoke night, what is {target}\'s attitude?',
    options: ['First one grabbing the mic singing ballads 🎤', 'Only sings funny group duets with friends 👯', 'Hypes everyone up from the front row 👏', 'Refuses to sing under any circumstances 🙈']
  },
  {
    id: 35,
    category: 'Entertainment 🎬',
    text: 'What kind of video games or mobile games does {target} enjoy?',
    options: ['Cozy puzzle games (Candy Crush, Wordle, Animal Crossing) 🧩', 'Action / Shooters (Call of Duty, Valorant) 🎯', 'Story-driven open world RPGs 🗡️', 'Party multiplayer games with friends (Among Us, Mario Kart) 🍄']
  },
  {
    id: 36,
    category: 'Entertainment 🎬',
    text: 'In a horror movie cinema, how does {target} react to jump scares?',
    options: ['Laughs at how predictable it was 😂', 'Screams and covers eyes with hoodie 🙈', 'Jumps out of seat and spills popcorn 🍿', 'Completely stone-faced and unfazed 🗿']
  },
  {
    id: 37,
    category: 'Entertainment 🎬',
    text: 'Which fictional world would {target} love to live in?',
    options: ['Hogwarts Wizarding World 🧙‍♂️', 'Marvel Cinematic Universe 🦸', 'Star Wars Galaxy far far away 🌌', 'Cozy Hobbit Shire with 7 meals a day 🧝']
  },
  {
    id: 38,
    category: 'Entertainment 🎬',
    text: 'How does {target} consume social media?',
    options: ['Scrolls TikTok / Reels for hours laughing 📱', 'Lurks silently without posting anything 🕵️', 'Posts aesthetic stories and photo dumps 📸', 'Hardly uses social media at all 🌿']
  },
  {
    id: 39,
    category: 'Entertainment 🎬',
    text: 'What is {target}\'s board game personality?',
    options: ['Super competitive — plays to win! 🏆', 'Trolls everyone and causes chaos 🃏', 'Here for the laughs and snacks 🍿', 'The rulebook lawyer who explains the steps 📖']
  },
  {
    id: 40,
    category: 'Entertainment 🎬',
    text: 'If {target} were a YouTuber or streamer, what channel would it be?',
    options: ['Travel & Food Vlogger 🍜', 'Gaming Streamer with funny commentary 🎮', 'Life Advice & Podcast Host 🎙️', 'Comedy Sketches & Meme reviews 🎭']
  },

  // Category 5: Quirks & Personality
  {
    id: 41,
    category: 'Quirks & Habits 🤪',
    text: 'What is {target}\'s biggest everyday pet peeve?',
    options: ['People chewing loudly or smacking lips 🥣', 'Slow walkers blocking the sidewalk 🚶', 'Being left on "Read" / ghosted 💬', 'People being chronically late ⏰']
  },
  {
    id: 42,
    category: 'Quirks & Habits 🤪',
    text: 'If {target} spots a spider in their bedroom, what happens?',
    options: ['Screams and calls someone else to remove it 😱', 'Traps it with a cup and releases outside 🍵', 'Relocates to a new bedroom forever 🏃', 'Squashes it fearlessly with a shoe 👟']
  },
  {
    id: 43,
    category: 'Quirks & Habits 🤪',
    text: 'How does {target} react when they receive a compliment?',
    options: ['Blushes and deflects awkwardly 🙈', 'Smiles warmly and says "Thank you!" 💖', 'Compliments the other person right back 🔁', 'Says "I know, right?" jokingly 😎']
  },
  {
    id: 44,
    category: 'Quirks & Habits 🤪',
    text: 'What is {target}\'s texting personality?',
    options: ['Sends 10 short rapid-fire messages in a row 💬', 'Sends voice notes that are like mini podcasts 🎙️', 'Uses hilarious GIFs, memes, and emojis 🐸', 'Takes 6 hours to reply with "k" 👍']
  },
  {
    id: 45,
    category: 'Quirks & Habits 🤪',
    text: 'How does {target} behave at a lively house party?',
    options: ['Dancing in the middle of the room 🕺', 'Petting the host\'s dog or cat in a quiet corner 🐕', 'Having a deep conversation in the kitchen 🍷', 'Floating around mingling with everyone 🤝']
  },
  {
    id: 46,
    category: 'Quirks & Habits 🤪',
    text: 'How does {target} handle an embarrassing stumble in public?',
    options: ['Bursts out laughing at themselves 😂', 'Checks if anyone saw and acts cool 🕶️', 'Looks down at the floor as if it was uneven 🧐', 'Wishes the ground would swallow them whole 🙈']
  },
  {
    id: 47,
    category: 'Quirks & Habits 🤪',
    text: 'What is {target}\'s online shopping cart habit?',
    options: ['Adds 50 items to cart and never buys them 🛒', 'Instant Buy-Now with 1-day express delivery 📦', 'Waits for a discount code or big sale 🏷️', 'Only buys what they desperately need 💡']
  },
  {
    id: 48,
    category: 'Quirks & Habits 🤪',
    text: 'How does {target} react to surprise gifts or parties?',
    options: ['Loves surprises! Pure excitement! 🎉', 'Suspicious if someone is acting weird 🕵️', 'Finds surprises slightly overwhelming 🥺', 'Already figured it out 3 days prior 🧠']
  },
  {
    id: 49,
    category: 'Quirks & Habits 🤪',
    text: 'What is {target}\'s favorite way to decompress after a rough day?',
    options: ['A long warm shower / bath + skincare 🛁', 'Venting to a trusted best friend 🗣️', 'Comfort food + favorite movie under a blanket 🍕', 'A sweaty workout or peaceful solo walk 🏃']
  },
  {
    id: 50,
    category: 'Quirks & Habits 🤪',
    text: 'If {target} were an animal, which spirit animal fits best?',
    options: ['Loyal & energetic Golden Retriever 🐕', 'Independent & mysterious Cat 🐈', 'Wise & calm Owl 🦉', 'Playful & mischievous Monkey 🐒']
  },

  // Category 6: Hypotheticals & Superpowers
  {
    id: 51,
    category: 'Hypothetical 🔮',
    text: 'If {target} could possess one superpower, which would they choose?',
    options: ['Instant Teleportation anywhere 🌌', 'Reading minds / Telepathy 🧠', 'Invisibility on demand 👻', 'Time Travel to past and future ⏳']
  },
  {
    id: 52,
    category: 'Hypothetical 🔮',
    text: 'If {target} won $10,000,000 in the lottery tomorrow, first move?',
    options: ['Buy a dream luxury house / penthouse 🏡', 'Book a first-class trip around the world ✈️', 'Invest smartly and retire early 📈', 'Shower family & friends with gifts 🎁']
  },
  {
    id: 53,
    category: 'Hypothetical 🔮',
    text: 'In a sudden Zombie Apocalypse, how long does {target} survive?',
    options: ['The mastermind who builds a safe fortress 🏰', 'The brave scout finding supplies 🎒', 'Survives on pure accidental luck 🍀', 'First one turned into a friendly zombie 🧟']
  },
  {
    id: 54,
    category: 'Hypothetical 🔮',
    text: 'If {target} could master any skill instantly like The Matrix?',
    options: ['Speaking all world languages fluently 🗣️', 'Playing piano or guitar like a virtuoso 🎹', 'Elite martial arts / self-defense 🥋', 'Coding the next revolutionary tech app 💻']
  },
  {
    id: 55,
    category: 'Hypothetical 🔮',
    text: 'If {target} could travel back in time, where would they go?',
    options: ['Roaring 1920s Jazz Age party 🎷', '1980s Neon Retro Synthwave era 🛼', 'Ancient Egypt / Greece wonders 🏺', 'The Year 3000 to see flying cars 🛸']
  },
  {
    id: 56,
    category: 'Hypothetical 🔮',
    text: 'If {target} were stranded on a deserted island, which ONE item do they bring?',
    options: ['A satellite phone with solar charger 📱', 'A sturdy survival knife / multitool 🔪', 'An endless supply of favorite snacks 🍫', 'A photo album of loved ones 📷']
  },
  {
    id: 57,
    category: 'Hypothetical 🔮',
    text: 'If {target} could talk to animals, which one would they speak to first?',
    options: ['Their own pet dog or cat 🐾', 'A wise old sea turtle or whale 🐋', 'A mischievous backyard squirrel 🐿️', 'A magnificent lion or tiger 🦁']
  },
  {
    id: 58,
    category: 'Hypothetical 🔮',
    text: 'If {target} could switch lives with a celebrity for 24 hours, who?',
    options: ['A world-famous Pop Star on stadium tour 🎤', 'A billionaire tech visionary 🚀', 'A Hollywood A-list actor on a red carpet 🎬', 'A royal living in a grand palace 👑']
  },
  {
    id: 59,
    category: 'Hypothetical 🔮',
    text: 'If {target} had to choose between never listening to music or never watching movies?',
    options: ['Keep Music, give up Movies 🎶', 'Keep Movies, give up Music 🎬', 'Finds this choice impossible to make 😭', 'Prefers podcasts anyway 🎙️']
  },
  {
    id: 60,
    category: 'Hypothetical 🔮',
    text: 'If {target} were invited on a one-way trip to Mars, would they go?',
    options: ['Yes! A pioneer for human civilization! 🚀', 'No way, Earth is too gorgeous and cozy 🌍', 'Only if best friends come along 🤝', 'Only if there is high-speed WiFi on Mars 📶']
  },

  // Category 7: Romance & Connection
  {
    id: 61,
    category: 'Love & Vibes 💖',
    text: 'What is {target}\'s ideal romantic or friendship date?',
    options: ['Candlelit rooftop dinner with city skyline views 🍷', 'Fun arcade games & street food hopping 🕹️', 'Stargazing picnic in a quiet park 🌌', 'Cozy couch movie marathon with takeout 🍕']
  },
  {
    id: 62,
    category: 'Love & Vibes 💖',
    text: 'What is {target}\'s primary love language?',
    options: ['Words of Affirmation & sweet messages 💌', 'Quality Time & undivided attention ⏳', 'Thoughtful Gifts & little surprises 🎁', 'Physical Touch & warm hugs 🫂']
  },
  {
    id: 63,
    category: 'Love & Vibes 💖',
    text: 'What trait does {target} value most in a close friend or partner?',
    options: ['Unshakeable Loyalty & trust 🛡️', 'A wicked sense of humor that makes them laugh 😂', 'Empathy & deep emotional intelligence 💖', 'Ambition & inspiring drive 🌟']
  },
  {
    id: 64,
    category: 'Love & Vibes 💖',
    text: 'How does {target} show affection when they truly care about someone?',
    options: ['Sending relatable memes and funny videos constantly 📱', 'Cooking or buying their favorite treats 🍩', 'Checking in to ask how their day was 💬', 'Being there unconditionally when times are tough 🤝']
  },
  {
    id: 65,
    category: 'Love & Vibes 💖',
    text: 'What is an immediate green flag for {target}?',
    options: ['Treating waiters and service staff with kindness ☕', 'Good hygiene and great perfume / cologne scent ✨', 'Remembering tiny details about them 🧠', 'Being comfortable laughing at themselves 😄']
  },
  {
    id: 66,
    category: 'Love & Vibes 💖',
    text: 'What is an instant dealbreaker or red flag for {target}?',
    options: ['Dishonesty and white lies 🚩', 'Being rude or entitled to others 😠', 'Constantly talking about themselves 🗣️', 'Bad communication / playing mind games 🎮']
  },
  {
    id: 67,
    category: 'Love & Vibes 💖',
    text: 'How does {target} resolve disagreements?',
    options: ['Talks it out calmly right away 🗣️', 'Needs 30 minutes of cool-down space first 🧘', 'Uses humor to break the tension 😄', 'Writes a thoughtful message explaining feelings 📝']
  },
  {
    id: 68,
    category: 'Love & Vibes 💖',
    text: 'What kind of compliment makes {target}\'s whole week?',
    options: ['"You have the best energy and make everyone smile!" ✨', '"You are brilliant and so talented!" 🧠', '"You look breathtaking today!" 😍', '"I trust you more than anyone else." 🤝']
  },
  {
    id: 69,
    category: 'Love & Vibes 💖',
    text: 'How would {target} describe their ideal anniversary celebration?',
    options: ['A surprise weekend getaway trip 🏖️', 'A romantic homemade dinner cooked together 🍝', 'A thrilling adventure activity 🎢', 'A cozy day off doing nothing together 🛋️']
  },
  {
    id: 70,
    category: 'Love & Vibes 💖',
    text: 'What song or playlist vibe matches {target}\'s romantic mood?',
    options: ['Soulful R&B & warm acoustic vibes 🎸', 'Classic 80s / 90s love ballads 📻', 'Dreamy modern indie pop ☁️', 'Fun upbeat love bops to dance to 💃']
  },

  // Category 8: Mindset & Secrets
  {
    id: 71,
    category: 'Mindset & Soul 🧠',
    text: 'Is {target} a spontaneous risk-taker or a meticulous planner?',
    options: ['100% Spontaneous — lives in the moment! 🌊', 'Calculated planner — likes safety nets 📋', 'Plans the big things, spontaneous with the rest ⚖️', 'Wants to be spontaneous but ends up overthinking 💭']
  },
  {
    id: 72,
    category: 'Mindset & Soul 🧠',
    text: 'What is {target}\'s biggest personal fear?',
    options: ['Heights / Falling from up high 🧗', 'Small enclosed tight spaces (claustrophobia) 📦', 'Creepy crawlers (spiders, snakes, bugs) 🕷️', 'Failure or letting loved ones down 💔']
  },
  {
    id: 73,
    category: 'Mindset & Soul 🧠',
    text: 'How does {target} make tough life decisions?',
    options: ['Follows their gut intuition / heart ❤️', 'Makes a logical pros and cons list 📊', 'Asks close friends and family for advice 🗣️', 'Flips a coin or sleeps on it 🪙']
  },
  {
    id: 74,
    category: 'Mindset & Soul 🧠',
    text: 'What motivates {target} the most in life?',
    options: ['Creating freedom & peace of mind 🕊️', 'Achieving greatness and financial success 💎', 'Making memories with people they love 💖', 'Learning, exploring, and self-growth 🌱']
  },
  {
    id: 75,
    category: 'Mindset & Soul 🧠',
    text: 'When {target} is alone in their car or room, what do they do?',
    options: ['Singing concert-level at top of lungs 🎤', 'Having fake arguments or movie speeches in head 🗣️', 'Dancing like nobody is watching 💃', 'Enjoying absolute blissful silence 🤫']
  },
  {
    id: 76,
    category: 'Mindset & Soul 🧠',
    text: 'What is {target}\'s stance on horoscopes or personality tests?',
    options: ['Loves them! Reads zodiac signs for fun 🔮', 'Enjoys MBTI / Enneagram personality psychology 🧠', 'Thinks it\'s all entertaining nonsense 🃏', 'Only believes the flattering parts ✨']
  },
  {
    id: 77,
    category: 'Mindset & Soul 🧠',
    text: 'If {target} wrote a book about their life, what would the title be?',
    options: ['"Chaos, Coffee, and Charm" ☕', '"How Did I Survive This Far?" 😂', '"Dream Big, Nap Often" 🛌', '"The Masterpiece in Progress" 🎨']
  },
  {
    id: 78,
    category: 'Mindset & Soul 🧠',
    text: 'How does {target} handle keeping a major secret?',
    options: ['Vault mode — takes it to the grave 🤐', 'Tells only their one closest soulmate 🤫', 'Bursts to share if it\'s funny gossip ☕', 'Forgets the secret five minutes later 🧠']
  },
  {
    id: 79,
    category: 'Mindset & Soul 🧠',
    text: 'What was {target}\'s dream job when they were 8 years old?',
    options: ['Astronaut exploring outer space 🚀', 'Rockstar / Singer on world tour 🎸', 'Doctor / Veterinarian saving animals 🐾', 'Professional Athlete or Superhero 🦸']
  },
  {
    id: 80,
    category: 'Mindset & Soul 🧠',
    text: 'What brings {target} the deepest genuine peace?',
    options: ['Sitting by the ocean waves at sunset 🌅', 'A cozy rainy afternoon indoors 🌧️', 'Laughing until their stomach hurts with friends 😂', 'Completing a huge goal they worked hard for 🏆']
  },

  // Category 9: Favorites & Style
  {
    id: 81,
    category: 'Style & Favorites 🌟',
    text: 'What is {target}\'s signature wardrobe color palette?',
    options: ['Sleek All-Black or Dark Charcoal 🖤', 'Bright energetic pastels or neon colors 🎨', 'Cozy earthy neutrals (beige, olive, brown) 🍂', 'Classic denim and white tees 👕']
  },
  {
    id: 82,
    category: 'Style & Favorites 🌟',
    text: 'Which shoe style would {target} choose to wear everyday?',
    options: ['Trendy white sneakers / running shoes 👟', 'Cozy slides or fluffy slippers 🩴', 'Stylish boots or high tops 🥾', 'Dressed-up smart loafers or heels 👠']
  },
  {
    id: 83,
    category: 'Style & Favorites 🌟',
    text: 'What accessory does {target} rarely leave the house without?',
    options: ['Stylish sunglasses 🕶️', 'Smartwatch or favorite jewelry piece ⌚', 'Baseball cap or cute beanie 🧢', 'A cute tote bag or sling backpack 🎒']
  },
  {
    id: 84,
    category: 'Style & Favorites 🌟',
    text: 'What is {target}\'s favorite season of the year?',
    options: ['Golden Autumn / Fall (sweaters & foliage) 🍂', 'Warm Summer (beaches & long nights) ☀️', 'Fresh Spring (blooms & warm breeze) 🌸', 'Crisp Winter (holidays & cozy fires) ❄️']
  },
  {
    id: 85,
    category: 'Style & Favorites 🌟',
    text: 'Which fragrance or scent profile does {target} gravitate toward?',
    options: ['Warm Vanilla & Caramel Bakery notes 🧁', 'Fresh Citrus & Crisp Ocean breeze 🍋', 'Deep Woody Sandalwood & Cedar 🌲', 'Subtle floral Jasmine & Rose 🌹']
  },
  {
    id: 86,
    category: 'Style & Favorites 🌟',
    text: 'What is {target}\'s ideal room lighting atmosphere?',
    options: ['Warm fairy lights / sunset projection lamp 🏮', 'Mood RGB neon strips (purple / blue) 🟣', 'Bright natural daylight pouring in ☀️', 'Dim candlelight for cozy vibes 🕯️']
  },
  {
    id: 87,
    category: 'Style & Favorites 🌟',
    text: 'If {target} could choose a dream home location, where would it be?',
    options: ['Glass penthouse in a buzzing global metropolis 🏙️', 'Cliffside villa overlooking the azure ocean 🌊', 'Cozy wooden cabin deep in a pine forest 🌲', 'Charming cottage in the rolling European hills 🏡']
  },
  {
    id: 88,
    category: 'Style & Favorites 🌟',
    text: 'What is {target}\'s favorite ice cream flavor?',
    options: ['Rich Chocolate Fudge Brownie 🍫', 'Cookies & Cream / Oreo crunch 🍪', 'Refreshing Mint Chocolate Chip 🌿', 'Fruity Strawberry / Mango swirl 🍓']
  },
  {
    id: 89,
    category: 'Style & Favorites 🌟',
    text: 'Which holiday celebration does {target} look forward to most?',
    options: ['New Year\'s Eve countdown & fireworks 🎆', 'Halloween costumes & spooky themes 🎃', 'Christmas / Winter Holidays cozy gatherings 🎄', 'Their own Birthday celebration week 🎂']
  },
  {
    id: 90,
    category: 'Style & Favorites 🌟',
    text: 'How does {target} prefer to capture memories?',
    options: ['Candid phone photos and funny videos 📸', 'Polaroid / Disposable film camera prints 🎞️', 'Live in the moment — rarely takes photos 👁️', 'Aesthetic Instagram posts and highlight reels 📱']
  },

  // Category 10: Wild & Social Scenarios
  {
    id: 91,
    category: 'Wild Scenarios 🚀',
    text: 'If {target} was stuck in an elevator for 2 hours, what do they do?',
    options: ['Makes friends with everyone inside immediately 🤝', 'Sits in the corner calmly scrolling on phone 📱', 'Hits the emergency button 10 times in panic 🚨', 'Takes a nap until the firefighters arrive 😴']
  },
  {
    id: 92,
    category: 'Wild Scenarios 🚀',
    text: 'If {target} had to sing in a talent show right now with no prep?',
    options: ['Picks a high-energy pop anthem and owns the stage 💃', 'Picks an emotional slow ballad 🎤', 'Turns it into a hilarious comedy performance 😂', 'Escapes through the back door quietly 🏃']
  },
  {
    id: 93,
    category: 'Wild Scenarios 🚀',
    text: 'What would {target} do if a waiter brings the wrong food order?',
    options: ['Eats it anyway without saying a word 😅', 'Politely asks the waiter to correct the dish 🙋', 'Asks their friend to speak to the waiter for them 🙈', 'Takes photos of it because it actually looks delicious 📸']
  },
  {
    id: 94,
    category: 'Wild Scenarios 🚀',
    text: 'If {target} had an extra $500 right this second to spend on FUN?',
    options: ['Book tickets to an upcoming concert or music festival 🎟️', 'A massive shopping spree for clothes & sneakers 🛍️', 'Take their best friends out for an epic dinner feast 🍽️', 'Buy a brand new gadget or gaming accessory 🎧']
  },
  {
    id: 95,
    category: 'Wild Scenarios 🚀',
    text: 'At an amusement park, which attraction does {target} head to first?',
    options: ['The tallest, steepest looping roller coaster 🎢', 'The haunted house or dark ride 👻', 'The bumper cars or water log flume 💦', 'The cotton candy and carnival game booths 🎪']
  },
  {
    id: 96,
    category: 'Wild Scenarios 🚀',
    text: 'How does {target} handle being the center of attention in a big crowd?',
    options: ['Loves the spotlight and shines naturally 🌟', 'Enjoys it for a brief moment then slips away 🕶️', 'Gets super shy and blushes bright pink 🙈', 'Cracks jokes to keep the energy light 😄']
  },
  {
    id: 97,
    category: 'Wild Scenarios 🚀',
    text: 'What would make {target} laugh so hard their stomach hurts?',
    options: ['Ridiculous blooper videos and animal fails 🐶', 'Witty sarcastic banter with best friends 💬', 'Someone laughing with a funny contagious laugh 😂', 'An inside joke that nobody else understands 🤫']
  },
  {
    id: 98,
    category: 'Wild Scenarios 🚀',
    text: 'If {target} were forced to change their name tomorrow, what vibe?',
    options: ['A sleek, mysterious one-syllable name (e.g. Leo, Kai, Jax, Liv) ⚡', 'An elegant classic royal name (e.g. Alexander, Victoria, Julian) 👑', 'A nature-inspired name (e.g. River, Phoenix, Storm, Willow) 🌿', 'Keep their original name — nothing beats it! 🛡️']
  },
  {
    id: 99,
    category: 'Wild Scenarios 🚀',
    text: 'What is {target}\'s real superpower in your friendship?',
    options: ['Always knowing how to make you laugh when down 😂', 'Giving the most honest, grounded life advice 🧠', 'Being down for any spontaneous wild adventure 🚀', 'Always having your back no matter what 🛡️']
  },
  {
    id: 100,
    category: 'Wild Scenarios 🚀',
    text: 'How well does {target} truly think you know them right now?',
    options: ['"You know me better than anyone in the universe!" 🔮', '"You know me pretty well, but I still have mysteries!" 🕵️', '"We think alike, it\'s basically telepathy!" ⚡', '"You\'re about to get surprised by my answers!" 😜']
  }
];

// ============================================================================
//  NON-REPEATABLE RANDOM SELECTION HELPER
// ============================================================================
export function pickRandomQuestion(usedIds = []) {
  const unused = QUESTIONS_BANK.filter(q => !usedIds.includes(q.id));
  const pool = unused.length > 0 ? unused : QUESTIONS_BANK;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

// Formats question text dynamically:
// If isTarget is true, converts "{target}" to "YOU"
// If isTarget is false, converts "{target}" to the target's display name
export function formatQuestionText(text, targetName = 'Friend', isTarget = false) {
  if (!text) return '';
  if (isTarget) {
    return text
      .replace(/\{target\}'s/g, 'YOUR')
      .replace(/\{target\}/g, 'YOU');
  }
  return text
    .replace(/\{target\}'s/g, `${targetName}'s`)
    .replace(/\{target\}/g, targetName);
}

// ============================================================================
//  WEB AUDIO SYNTHESIZER
// ============================================================================
class WhoKnowsWhomAudioSynthesizer {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Soft selection tap
  playPop() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.07);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch (e) {}
  }

  // Answer locked in chime
  playLock() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(640, t + 0.12);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    } catch (e) {}
  }

  // Partner locked-in chime alert
  playPartnerLocked() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.08);
        gain.gain.setValueAtTime(0.18, t + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.08);
        osc.stop(t + idx * 0.08 + 0.14);
      });
    } catch (e) {}
  }

  // Correct match euphoric harmony (C - E - G - high C)
  playMatch() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.09);
        gain.gain.setValueAtTime(0.24, t + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.09);
        osc.stop(t + idx * 0.09 + 0.28);
      });
    } catch (e) {}
  }

  // Close mismatch chime (warm mellow lower chord)
  playMismatch() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [330, 293.66].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.12);
        gain.gain.setValueAtTime(0.15, t + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.12);
        osc.stop(t + idx * 0.12 + 0.2);
      });
    } catch (e) {}
  }

  // Timer warning tick
  playTick() {
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  }
}

// ============================================================================
//  INITIAL DATA FACTORY
// ============================================================================
export const whoKnowsWhomInitialData = (player1, player2) => {
  const firstQ = pickRandomQuestion([]);
  const p1Id = String(player1?._id || player1?.id || 'p1');
  const p2Id = String(player2?._id || player2?.id || 'p2');

  return {
    gameType: 'whoknowswhom',
    status: 'invited',
    player1,
    player2,
    roundNum: 1,
    totalRounds: TOTAL_ROUNDS,
    targetPlayerId: p1Id, // Round 1 starts with Player 1 as Subject/Target
    currentQuestion: firstQ,
    usedQuestionIds: [firstQ.id],
    phase: 'answering', // 'answering' | 'revealing' | 'finished'
    p1Answer: null, // option index (0..3)
    p2Answer: null,
    p1Score: 0,
    p2Score: 0,
    scores: {
      [p1Id]: 0,
      [p2Id]: 0
    },
    matchesCount: 0,
    roundHistory: [],
    questionStartedAt: Date.now(),
    turnPlayerId: p1Id,
    mode: 'live'
  };
};

// ============================================================================
//  MAIN COMPONENT: WhoKnowsWhomGame
// ============================================================================
export const WhoKnowsWhomGame = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme = true,
  soloMode = false
}) => {
  const audioRef = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [autoAdvanceCountdown, setAutoAdvanceCountdown] = useState(4);
  const timerRef = useRef(null);
  const revealTimerRef = useRef(null);
  const gameDataRef = useRef(gameData);

  // Initialize audio synthesizer once
  useEffect(() => {
    audioRef.current = new WhoKnowsWhomAudioSynthesizer();
    return () => {
      clearInterval(timerRef.current);
      clearInterval(revealTimerRef.current);
    };
  }, []);

  // Normalize gameData and default fallback for local/solo preview
  const activeData = gameData || {
    player1: { id: 'p1', username: 'You', avatar: '' },
    player2: { id: 'p2', username: 'Juicy Bot 🤖', avatar: '' },
    roundNum: 1,
    totalRounds: TOTAL_ROUNDS,
    targetPlayerId: 'p1',
    currentQuestion: QUESTIONS_BANK[0],
    usedQuestionIds: [QUESTIONS_BANK[0].id],
    phase: 'answering',
    p1Answer: null,
    p2Answer: null,
    p1Score: 0,
    p2Score: 0,
    matchesCount: 0,
    roundHistory: [],
    questionStartedAt: Date.now(),
    status: 'active'
  };

  useEffect(() => {
    gameDataRef.current = activeData;
  }, [activeData]);

  const {
    player1,
    player2,
    roundNum = 1,
    totalRounds = TOTAL_ROUNDS,
    targetPlayerId,
    currentQuestion,
    usedQuestionIds = [],
    phase = 'answering',
    p1Answer,
    p2Answer,
    p1Score = 0,
    p2Score = 0,
    matchesCount = 0,
    roundHistory = [],
    questionStartedAt,
    status = 'active'
  } = activeData;

  const p1Id = String(player1?._id || player1?.id || 'p1');
  const p2Id = String(player2?._id || player2?.id || 'p2');
  const myId = String(userId || p1Id);

  const isP1 = myId === p1Id;
  const isP2 = myId === p2Id;
  const isTarget = myId === String(targetPlayerId);

  const targetPlayer = String(targetPlayerId) === p1Id ? player1 : player2;
  const guesserPlayer = String(targetPlayerId) === p1Id ? player2 : player1;
  const targetName = targetPlayer?.username || (String(targetPlayerId) === p1Id ? 'Player 1' : 'Player 2');
  const guesserName = guesserPlayer?.username || (String(targetPlayerId) === p1Id ? 'Player 2' : 'Player 1');
  const opponentPlayer = isP1 ? player2 : player1;

  const myAnswer = isP1 ? p1Answer : p2Answer;
  const oppAnswer = isP1 ? p2Answer : p1Answer;
  const myAnswerLocked = myAnswer !== null && myAnswer !== undefined;
  const oppAnswerLocked = oppAnswer !== null && oppAnswer !== undefined;

  // Sound helper
  const playSfx = useCallback((type) => {
    if (!soundEnabled || !audioRef.current) return;
    try {
      if (type === 'pop') audioRef.current.playPop();
      else if (type === 'lock') audioRef.current.playLock();
      else if (type === 'partner') audioRef.current.playPartnerLocked();
      else if (type === 'match') audioRef.current.playMatch();
      else if (type === 'mismatch') audioRef.current.playMismatch();
      else if (type === 'tick') audioRef.current.playTick();
    } catch (e) {}
  }, [soundEnabled]);

  // Keep local selected option in sync with myAnswer
  useEffect(() => {
    setSelectedOption(myAnswer !== null && myAnswer !== undefined ? myAnswer : null);
  }, [myAnswer, roundNum]);

  // Alert when partner locks in
  const prevOppLockedRef = useRef(oppAnswerLocked);
  useEffect(() => {
    if (!prevOppLockedRef.current && oppAnswerLocked && phase === 'answering') {
      playSfx('partner');
    }
    prevOppLockedRef.current = oppAnswerLocked;
  }, [oppAnswerLocked, phase, playSfx]);

  // Timer countdown per question
  useEffect(() => {
    clearInterval(timerRef.current);
    if (status === 'active' && phase === 'answering' && questionStartedAt) {
      const tick = () => {
        const elapsed = Math.floor((Date.now() - questionStartedAt) / 1000);
        const remaining = Math.max(0, QUESTION_TIME_LIMIT - elapsed);
        setTimeLeft(remaining);

        if (remaining <= 5 && remaining > 0 && !myAnswerLocked) {
          playSfx('tick');
        }

        // Auto-lock in random option on timeout
        if (remaining === 0 && !myAnswerLocked) {
          clearInterval(timerRef.current);
          handleSelectOption(Math.floor(Math.random() * 4), true);
        }
      };

      tick();
      timerRef.current = setInterval(tick, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [status, phase, questionStartedAt, myAnswerLocked]);

  // Bot response simulation in Solo Mode
  useEffect(() => {
    if (soloMode && phase === 'answering' && myAnswerLocked && !oppAnswerLocked) {
      const botDelay = setTimeout(() => {
        // Juicy Bot makes realistic pick (60% chance of matching if guesser, or random answer if target)
        let botPick = 0;
        if (!isTarget) {
          // Bot is target: picks random or thoughtful option
          botPick = Math.floor(Math.random() * 4);
        } else {
          // Bot is guesser: 65% chance of picking what user picked!
          const shouldMatch = Math.random() < 0.65;
          botPick = shouldMatch ? myAnswer : (myAnswer + 1 + Math.floor(Math.random() * 3)) % 4;
        }

        const gd = gameDataRef.current || activeData;
        const newGd = {
          ...gd,
          p2Answer: botPick
        };
        applyAnswer(newGd, botPick, false);
      }, 1200);

      return () => clearTimeout(botDelay);
    }
  }, [soloMode, phase, myAnswerLocked, oppAnswerLocked, isTarget, myAnswer]);

  // Handles choosing and locking in an answer
  const handleSelectOption = (idx, isAuto = false) => {
    if (myAnswerLocked || phase !== 'answering') return;
    setSelectedOption(idx);
    playSfx(isAuto ? 'pop' : 'lock');

    const gd = gameDataRef.current || activeData;
    const isSubject = String(gd.targetPlayerId) === myId;
    const updatedGd = {
      ...gd,
      [isP1 ? 'p1Answer' : 'p2Answer']: idx,
      lastActionAt: Date.now()
    };

    applyAnswer(updatedGd, idx, isP1);
  };

  // Applies answer and triggers reveal phase if both locked in
  const applyAnswer = (currentGd, answerIdx, answeringIsP1) => {
    const isP1Locked = answeringIsP1 ? true : (currentGd.p1Answer !== null && currentGd.p1Answer !== undefined);
    const isP2Locked = !answeringIsP1 ? true : (currentGd.p2Answer !== null && currentGd.p2Answer !== undefined);

    if (isP1Locked && isP2Locked) {
      // Both locked in -> Enter Revealing Phase!
      const targetAns = String(currentGd.targetPlayerId) === p1Id ? currentGd.p1Answer : currentGd.p2Answer;
      const guesserAns = String(currentGd.targetPlayerId) === p1Id ? currentGd.p2Answer : currentGd.p1Answer;
      const isMatch = targetAns === guesserAns;

      // Guesser earns +100 points if they guessed target's choice correctly!
      const newP1Score = Number(currentGd.p1Score || 0) + (String(currentGd.targetPlayerId) !== p1Id && isMatch ? 100 : 0);
      const newP2Score = Number(currentGd.p2Score || 0) + (String(currentGd.targetPlayerId) !== p2Id && isMatch ? 100 : 0);
      const newMatchesCount = Number(currentGd.matchesCount || 0) + (isMatch ? 1 : 0);

      const roundRecord = {
        roundNum: currentGd.roundNum,
        question: currentGd.currentQuestion,
        targetPlayerId: currentGd.targetPlayerId,
        targetAnswer: targetAns,
        guesserAnswer: guesserAns,
        isMatch
      };

      const revealingGd = {
        ...currentGd,
        phase: 'revealing',
        p1Score: newP1Score,
        p2Score: newP2Score,
        scores: {
          [p1Id]: newP1Score,
          [p2Id]: newP2Score
        },
        matchesCount: newMatchesCount,
        roundHistory: [...(currentGd.roundHistory || []), roundRecord]
      };

      if (isMatch) playSfx('match');
      else playSfx('mismatch');

      if (onSendGameMessage) {
        onSendGameMessage(revealingGd);
      }
    } else {
      // Only one player locked in so far
      if (onSendGameMessage) {
        onSendGameMessage(currentGd);
      }
    }
  };

  // Auto-countdown in revealing phase to advance to next round
  useEffect(() => {
    clearInterval(revealTimerRef.current);
    if (phase === 'revealing' && status === 'active') {
      setAutoAdvanceCountdown(4);
      let count = 4;
      revealTimerRef.current = setInterval(() => {
        count -= 1;
        setAutoAdvanceCountdown(count);
        if (count <= 0) {
          clearInterval(revealTimerRef.current);
          // Only player 1 triggers the state advance to avoid race conditions
          if (isP1 || soloMode) {
            handleAdvanceRound();
          }
        }
      }, 1000);
      return () => clearInterval(revealTimerRef.current);
    }
  }, [phase, status, isP1, soloMode]);

  // Advances to next round or finishes game
  const handleAdvanceRound = () => {
    clearInterval(revealTimerRef.current);
    const gd = gameDataRef.current || activeData;
    if (gd.phase !== 'revealing') return;

    if (gd.roundNum >= gd.totalRounds) {
      // Game Complete!
      const finalGd = {
        ...gd,
        phase: 'finished',
        status: 'finished',
        winnerId: gd.p1Score > gd.p2Score ? p1Id : (gd.p2Score > gd.p1Score ? p2Id : 'draw')
      };
      if (onSendGameMessage) onSendGameMessage(finalGd);
    } else {
      // Advance to next round:
      // - Next question from non-repeating set
      // - Target player alternates!
      const nextTargetId = String(gd.targetPlayerId) === p1Id ? p2Id : p1Id;
      const nextQ = pickRandomQuestion(gd.usedQuestionIds || []);
      const nextGd = {
        ...gd,
        roundNum: gd.roundNum + 1,
        targetPlayerId: nextTargetId,
        currentQuestion: nextQ,
        usedQuestionIds: [...(gd.usedQuestionIds || []), nextQ.id],
        phase: 'answering',
        p1Answer: null,
        p2Answer: null,
        questionStartedAt: Date.now(),
        turnPlayerId: nextTargetId
      };
      if (onSendGameMessage) onSendGameMessage(nextGd);
    }
  };

  // Shuffle / Reroll current question if target wants a different one
  const handleShuffleQuestion = () => {
    if (phase !== 'answering' || myAnswerLocked || !isTarget) return;
    playSfx('pop');
    const gd = gameDataRef.current || activeData;
    const newQ = pickRandomQuestion(gd.usedQuestionIds || []);
    const updatedGd = {
      ...gd,
      currentQuestion: newQ,
      usedQuestionIds: [...(gd.usedQuestionIds || []), newQ.id],
      questionStartedAt: Date.now()
    };
    if (onSendGameMessage) onSendGameMessage(updatedGd);
  };

  // Rematch / Play Again handler
  const handleRematch = () => {
    playSfx('pop');
    const fresh = whoKnowsWhomInitialData(player1, player2);
    fresh.status = 'active';
    if (onSendGameMessage) onSendGameMessage(fresh);
  };

  // Calculations for compatibility
  const totalRoundsPlayed = roundHistory.length;
  const compatibilityPct = totalRoundsPlayed > 0
    ? Math.round((matchesCount / totalRoundsPlayed) * 100)
    : 0;

  // Compatibility Rank & Title
  const getCompatibilityRank = (pct) => {
    if (pct >= 80) return { title: '🔮 Telepathic Soulmates', badge: 'Ultra Match!', color: '#a855f7', desc: 'You read each other\'s minds like an open book!' };
    if (pct >= 60) return { title: '🔥 Inseparable Besties', badge: 'High Synergy', color: '#ec4899', desc: 'Incredible chemistry and deep mutual understanding!' };
    if (pct >= 40) return { title: '✨ Dynamic Duo', badge: 'Good Vibes', color: '#06b6d4', desc: 'Great connection with a few spicy surprising twists!' };
    return { title: '🕵️ Mystery Explorers', badge: 'Curious Minds', color: '#f59e0b', desc: 'Still lots of fascinating secrets left to uncover about each other!' };
  };

  const compRank = getCompatibilityRank(compatibilityPct);
  const formattedQuestion = formatQuestionText(currentQuestion?.text, targetName, isTarget);

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 720,
        mx: 'auto',
        my: { xs: 0, sm: 'auto' },
        p: 0,
        color: isDarkTheme ? '#fff' : '#1e293b',
        borderRadius: 4,
        background: isDarkTheme
          ? 'linear-gradient(145deg, rgba(23, 15, 38, 0.95), rgba(15, 23, 42, 0.98))'
          : 'linear-gradient(145deg, #f8fafc, #f1f5f9)',
        boxShadow: isDarkTheme
          ? '0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          : '0 20px 40px rgba(0, 0, 0, 0.1)',
        border: isDarkTheme ? '1px solid rgba(168, 85, 247, 0.25)' : '1px solid #e2e8f0',
        fontFamily: "'Inter', sans-serif",
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flex: { xs: '0 1 auto', sm: '0 0 auto' },
        minHeight: { xs: 0, sm: 'auto' },
        maxHeight: { xs: 'calc(100dvh - 190px)', sm: 'none' }
      }}
    >
      {/* 🌟 Glowing Ambient Orbs */}
      <Box
        sx={{
          position: 'absolute',
          top: -60,
          left: -60,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -60,
          right: -60,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.25) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      {/* Scrollable inner container on mobile screens */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          p: { xs: 1.5, sm: 2.5 },
          flex: { xs: '1 1 auto', sm: '0 0 auto' },
          minHeight: 0,
          overflowY: { xs: 'auto', sm: 'visible' },
          overflowX: 'hidden',
          WebkitOverflowScrolling: 'touch',
          '&::-webkit-scrollbar': { width: { xs: 4, sm: 6 } },
          '&::-webkit-scrollbar-thumb': {
            background: isDarkTheme ? 'rgba(168, 85, 247, 0.35)' : 'rgba(148, 163, 184, 0.5)',
            borderRadius: 3
          }
        }}
      >

      {/* ── TOP HEADER / LIVE BAR ─────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          pb: 1.5,
          borderBottom: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: '#fff',
              fontSize: '1.2rem',
              boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)'
            }}
          >
            🔮
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.15rem' }, letterSpacing: '-0.02em' }}>
                Who Knows Whom?
              </Typography>
              <Chip
                label="LIVE 1v1"
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#fff',
                  px: 0.5
                }}
              />
            </Box>
            <Typography variant="caption" sx={{ color: isDarkTheme ? '#94a3b8' : '#64748b' }}>
              Head-to-Head Compatibility & Friendship Quiz
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <Tooltip title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}>
            <IconButton
              size="small"
              onClick={() => setSoundEnabled(!soundEnabled)}
              sx={{ color: isDarkTheme ? '#cbd5e1' : '#475569' }}
            >
              {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title="How to Play">
            <IconButton
              size="small"
              onClick={() => setShowHowToPlay(true)}
              sx={{ color: isDarkTheme ? '#cbd5e1' : '#475569' }}
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ── PLAYERS & REAL-TIME MATCH STATUS ─────────────────────────── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          mb: 2,
          borderRadius: 3,
          background: isDarkTheme ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
          border: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #e2e8f0'
        }}
      >
        {/* Player 1 Card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.2,
            p: 1,
            minWidth: 0,
            overflow: 'hidden',
            borderRadius: 2,
            background: String(targetPlayerId) === p1Id
              ? 'rgba(168, 85, 247, 0.12)'
              : 'transparent',
            border: String(targetPlayerId) === p1Id
              ? '1px solid rgba(168, 85, 247, 0.35)'
              : '1px solid transparent'
          }}
        >
          <Avatar
            src={player1?.avatar}
            sx={{
              width: 38,
              height: 38,
              border: '2px solid #a855f7',
              bgcolor: '#a855f7',
              fontSize: '1rem',
              fontWeight: 700
            }}
          >
            {player1?.username?.[0]?.toUpperCase() || 'P1'}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {player1?.username || 'Player 1'}
              </Typography>
              {isP1 && (
                <Chip label="YOU" size="small" sx={{ height: 16, fontSize: '0.6rem', bgcolor: '#a855f7', color: '#fff', px: 0.2 }} />
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.2 }}>
              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', color: '#a855f7', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {p1Score} pts
              </Typography>
              {p1Answer !== null && p1Answer !== undefined ? (
                <Chip label="Locked ✓" size="small" sx={{ height: 16, fontSize: '0.58rem', bgcolor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', border: '1px solid #10b981' }} />
              ) : (
                <Typography sx={{ fontSize: '0.68rem', color: isDarkTheme ? '#64748b' : '#94a3b8' }}>
                  Thinking...
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        {/* Center Round & Compatibility Dial */}
        <Box sx={{ textAlign: 'center', px: 1 }}>
          <Chip
            icon={<FavoriteIcon sx={{ fontSize: '0.85rem !important', color: '#ec4899' }} />}
            label={`${compatibilityPct}% Match`}
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: '0.72rem',
              bgcolor: isDarkTheme ? 'rgba(236, 72, 153, 0.15)' : 'rgba(236, 72, 153, 0.1)',
              color: '#ec4899',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              mb: 0.5
            }}
          />
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: isDarkTheme ? '#94a3b8' : '#64748b' }}>
            Round {roundNum} / {totalRounds}
          </Typography>
        </Box>

        {/* Player 2 Card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 1.2,
            p: 1,
            minWidth: 0,
            overflow: 'hidden',
            borderRadius: 2,
            background: String(targetPlayerId) === p2Id
              ? 'rgba(236, 72, 153, 0.12)'
              : 'transparent',
            border: String(targetPlayerId) === p2Id
              ? '1px solid rgba(236, 72, 153, 0.35)'
              : '1px solid transparent'
          }}
        >
          <Box sx={{ textAlign: 'right', minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
              {isP2 && (
                <Chip label="YOU" size="small" sx={{ height: 16, fontSize: '0.6rem', bgcolor: '#ec4899', color: '#fff', px: 0.2 }} />
              )}
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {player2?.username || 'Player 2'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.8, mt: 0.2 }}>
              {p2Answer !== null && p2Answer !== undefined ? (
                <Chip label="Locked ✓" size="small" sx={{ height: 16, fontSize: '0.58rem', bgcolor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', border: '1px solid #10b981' }} />
              ) : (
                <Typography sx={{ fontSize: '0.68rem', color: isDarkTheme ? '#64748b' : '#94a3b8' }}>
                  Thinking...
                </Typography>
              )}
              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', color: '#ec4899', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {p2Score} pts
              </Typography>
            </Box>
          </Box>
          <Avatar
            src={player2?.avatar}
            sx={{
              width: 38,
              height: 38,
              border: '2px solid #ec4899',
              bgcolor: '#ec4899',
              fontSize: '1rem',
              fontWeight: 700
            }}
          >
            {player2?.username?.[0]?.toUpperCase() || 'P2'}
          </Avatar>
        </Box>
      </Box>

      {/* ── ACTIVE GAME CONTENT ─────────────────────────────────────── */}
      {phase !== 'finished' ? (
        <Box>
          {/* Target Role & Timer Banner */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 1.5,
              px: 1
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip
                label={currentQuestion?.category || 'General 💬'}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  color: isDarkTheme ? '#e2e8f0' : '#334155'
                }}
              />
              <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: isTarget ? '#10b981' : '#38bdf8' }}>
                {isTarget ? (
                  '🌟 Pick YOUR honest answer!'
                ) : (
                  `🎯 Predict what ${targetName} will choose!`
                )}
              </Typography>
            </Box>

            {/* Timer countdown ring / badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              {isTarget && phase === 'answering' && !myAnswerLocked && (
                <Tooltip title="Shuffle question for a different topic">
                  <IconButton
                    size="small"
                    onClick={handleShuffleQuestion}
                    sx={{ color: isDarkTheme ? '#94a3b8' : '#64748b' }}
                  >
                    <ShuffleIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              <Chip
                label={`⏱️ ${timeLeft}s`}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  bgcolor: timeLeft <= 5 ? 'rgba(239, 68, 68, 0.2)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)'),
                  color: timeLeft <= 5 ? '#ef4444' : (isDarkTheme ? '#f8fafc' : '#0f172a'),
                  border: timeLeft <= 5 ? '1px solid #ef4444' : 'none',
                  animation: timeLeft <= 5 ? 'pulse 1s infinite' : 'none'
                }}
              />
            </Box>
          </Box>

          {/* Time Progress Bar */}
          <LinearProgress
            variant="determinate"
            value={(timeLeft / QUESTION_TIME_LIMIT) * 100}
            sx={{
              height: 4,
              borderRadius: 2,
              mb: 2.5,
              bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
              '& .MuiLinearProgress-bar': {
                background: timeLeft <= 5
                  ? '#ef4444'
                  : 'linear-gradient(90deg, #a855f7, #ec4899)'
              }
            }}
          />

          {/* Main Question Card */}
          <Box
            sx={{
              p: { xs: 2, sm: 2.5 },
              mb: 2.5,
              borderRadius: 3,
              textAlign: 'center',
              background: isDarkTheme
                ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(236, 72, 153, 0.08))'
                : 'linear-gradient(135deg, #f1f5f9, #f8fafc)',
              border: isDarkTheme ? '1px solid rgba(168, 85, 247, 0.25)' : '1px solid #e2e8f0',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)'
            }}
          >
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.05rem', sm: '1.25rem' },
                lineHeight: 1.4,
                letterSpacing: '-0.01em',
                color: isDarkTheme ? '#f8fafc' : '#0f172a'
              }}
            >
              {formattedQuestion}
            </Typography>
          </Box>

          {/* ── MOBILE: Compact stacked option buttons (xs only) ── */}
          <Box sx={{ display: { xs: 'flex', sm: 'none' }, flexDirection: 'column', gap: 1, mb: 2 }}>
            {currentQuestion?.options?.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isRevealing = phase === 'revealing';
              const targetAnswerIndex = String(targetPlayerId) === p1Id ? p1Answer : p2Answer;
              const guesserAnswerIndex = String(targetPlayerId) === p1Id ? p2Answer : p1Answer;
              const isTargetPick = targetAnswerIndex === idx;
              const isGuesserPick = guesserAnswerIndex === idx;
              const isMatch = isTargetPick && isGuesserPick;

              let mobileBg = isDarkTheme ? 'rgba(255,255,255,0.05)' : '#f8fafc';
              let mobileBorder = isDarkTheme ? 'rgba(255,255,255,0.1)' : '#e2e8f0';
              if (isRevealing) {
                if (isMatch) { mobileBg = 'rgba(16,185,129,0.18)'; mobileBorder = '#10b981'; }
                else if (isTargetPick) { mobileBg = 'rgba(168,85,247,0.18)'; mobileBorder = '#a855f7'; }
                else if (isGuesserPick) { mobileBg = 'rgba(239,68,68,0.13)'; mobileBorder = '#ef4444'; }
              } else if (isSelected) {
                mobileBg = 'rgba(168,85,247,0.2)'; mobileBorder = '#a855f7';
              }

              return (
                <Box
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.2,
                    px: 1.5,
                    py: 1.1,
                    borderRadius: 2,
                    cursor: myAnswerLocked || phase !== 'answering' ? 'default' : 'pointer',
                    background: mobileBg,
                    border: `2px solid ${mobileBorder}`,
                    transition: 'all 0.18s ease',
                    position: 'relative',
                    '&:active': { transform: !myAnswerLocked && phase === 'answering' ? 'scale(0.98)' : 'none' }
                  }}
                >
                  <Box
                    sx={{
                      width: 26, height: 26, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.78rem', fontWeight: 800, flexShrink: 0,
                      bgcolor: isSelected || (isRevealing && (isTargetPick || isGuesserPick)) ? '#a855f7' : (isDarkTheme ? 'rgba(255,255,255,0.1)' : '#e2e8f0'),
                      color: isSelected || (isRevealing && (isTargetPick || isGuesserPick)) ? '#fff' : (isDarkTheme ? '#cbd5e1' : '#475569')
                    }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </Box>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.84rem', flex: 1, lineHeight: 1.3 }}>
                    {optionText}
                  </Typography>
                  {isRevealing && isMatch && (
                    <Chip label="✓ MATCH" size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800, bgcolor: '#10b981', color: '#fff' }} />
                  )}
                  {isRevealing && !isMatch && isTargetPick && (
                    <Chip label="👑 Truth" size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700, bgcolor: '#a855f7', color: '#fff' }} />
                  )}
                  {isRevealing && !isMatch && isGuesserPick && (
                    <Chip label="🎯 Guess" size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700, bgcolor: '#ef4444', color: '#fff' }} />
                  )}
                  {!isRevealing && isSelected && (
                    <CheckCircleIcon sx={{ color: '#a855f7', fontSize: '1.1rem', flexShrink: 0 }} />
                  )}
                </Box>
              );
            })}
          </Box>

          {/* ── DESKTOP: 4 Interactive Option Cards (sm+) ── */}
          <Box
            sx={{
              display: { xs: 'none', sm: 'grid' },
              gridTemplateColumns: '1fr 1fr',
              gap: 1.5,
              mb: 2.5
            }}
          >
            {currentQuestion?.options?.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isRevealing = phase === 'revealing';

              // Reveal status
              const targetAnswerIndex = String(targetPlayerId) === p1Id ? p1Answer : p2Answer;
              const guesserAnswerIndex = String(targetPlayerId) === p1Id ? p2Answer : p1Answer;
              const isTargetPick = targetAnswerIndex === idx;
              const isGuesserPick = guesserAnswerIndex === idx;
              const isMatch = isTargetPick && isGuesserPick;

              let cardBg = isDarkTheme ? 'rgba(255, 255, 255, 0.04)' : '#ffffff';
              let cardBorder = isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0';

              if (isRevealing) {
                if (isMatch) {
                  cardBg = 'rgba(16, 185, 129, 0.2)';
                  cardBorder = '#10b981';
                } else if (isTargetPick) {
                  cardBg = 'rgba(168, 85, 247, 0.2)';
                  cardBorder = '#a855f7';
                } else if (isGuesserPick) {
                  cardBg = 'rgba(239, 68, 68, 0.15)';
                  cardBorder = '#ef4444';
                }
              } else if (isSelected) {
                cardBg = 'rgba(168, 85, 247, 0.22)';
                cardBorder = '#a855f7';
              }

              return (
                <Box
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    cursor: myAnswerLocked || phase !== 'answering' ? 'default' : 'pointer',
                    background: cardBg,
                    border: `2px solid ${cardBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                      transform: !myAnswerLocked && phase === 'answering' ? 'translateY(-2px)' : 'none',
                      boxShadow: !myAnswerLocked && phase === 'answering' ? '0 6px 20px rgba(168, 85, 247, 0.3)' : 'none',
                      borderColor: !myAnswerLocked && phase === 'answering' ? '#a855f7' : cardBorder
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        bgcolor: isSelected || (isRevealing && (isTargetPick || isGuesserPick))
                          ? '#a855f7'
                          : (isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : '#e2e8f0'),
                        color: isSelected || (isRevealing && (isTargetPick || isGuesserPick)) ? '#fff' : (isDarkTheme ? '#cbd5e1' : '#475569')
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Box>
                    <Typography sx={{ fontWeight: 600, fontSize: { xs: '0.88rem', sm: '0.95rem' } }}>
                      {optionText}
                    </Typography>
                  </Box>

                  {/* Badges during Reveal Phase */}
                  {isRevealing && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.4 }}>
                      {isMatch && (
                        <Chip
                          label="MATCH! 🎉"
                          size="small"
                          sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#10b981', color: '#fff' }}
                        />
                      )}
                      {!isMatch && isTargetPick && (
                        <Chip
                          label={`👑 ${targetName}'s Truth`}
                          size="small"
                          sx={{ height: 20, fontSize: '0.62rem', fontWeight: 700, bgcolor: '#a855f7', color: '#fff' }}
                        />
                      )}
                      {!isMatch && isGuesserPick && (
                        <Chip
                          label={`🎯 ${guesserName}'s Guess`}
                          size="small"
                          sx={{ height: 20, fontSize: '0.62rem', fontWeight: 700, bgcolor: '#ef4444', color: '#fff' }}
                        />
                      )}
                    </Box>
                  )}

                  {/* Checkmark when currently selected by active player */}
                  {!isRevealing && isSelected && (
                    <CheckCircleIcon sx={{ color: '#a855f7', fontSize: '1.25rem' }} />
                  )}
                </Box>
              );
            })}
          </Box>

          {/* ── REVEAL RESULT CALLOUT BANNER ─────────────────────────── */}
          {phase === 'revealing' && (
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                textAlign: 'center',
                animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                background: String(targetPlayerId) === p1Id
                  ? (p1Answer === p2Answer ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.3))' : 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(245, 158, 11, 0.2))')
                  : (p2Answer === p1Answer ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.3))' : 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(245, 158, 11, 0.2))'),
                border: String(targetPlayerId) === p1Id
                  ? (p1Answer === p2Answer ? '1px solid #10b981' : '1px solid rgba(245, 158, 11, 0.4)')
                  : (p2Answer === p1Answer ? '1px solid #10b981' : '1px solid rgba(245, 158, 11, 0.4)'),
                mb: 2
              }}
            >
              {((String(targetPlayerId) === p1Id && p1Answer === p2Answer) || (String(targetPlayerId) === p2Id && p2Answer === p1Answer)) ? (
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: '#10b981' }}>
                    ✨ MIND READERS! IT\'S A MATCH! (+100 pts)
                  </Typography>
                  <Typography variant="body2" sx={{ color: isDarkTheme ? '#cbd5e1' : '#475569', mt: 0.4 }}>
                    {guesserName} accurately predicted {targetName}'s choice!
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: '#f59e0b' }}>
                    😅 OOPS! CLOSE BUT DIFFERENT!
                  </Typography>
                  <Typography variant="body2" sx={{ color: isDarkTheme ? '#cbd5e1' : '#475569', mt: 0.4 }}>
                    {guesserName} guessed differently, but now you know each other even better!
                  </Typography>
                </Box>
              )}

              {/* Next Round Button */}
              <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
                <Button
                  variant="contained"
                  onClick={handleAdvanceRound}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                    color: '#fff',
                    fontWeight: 700,
                    px: 3,
                    borderRadius: 2,
                    textTransform: 'none',
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)'
                  }}
                >
                  {roundNum >= totalRounds ? 'See Final Compatibility ✨' : `Next Round (${autoAdvanceCountdown}s) ➡️`}
                </Button>
              </Box>
            </Box>
          )}

          {/* Answering status bar when waiting for partner */}
          {phase === 'answering' && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: isDarkTheme ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                border: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #e2e8f0'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {myAnswerLocked ? (
                  <CheckCircleIcon sx={{ color: '#10b981', fontSize: '1.2rem' }} />
                ) : (
                  <PsychologyIcon sx={{ color: '#a855f7', fontSize: '1.2rem' }} />
                )}
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  {myAnswerLocked
                    ? `You\'ve locked in! Waiting for ${opponentPlayer?.username || 'partner'} to answer...`
                    : 'Tap an option above to lock in your answer!'}
                </Typography>
              </Box>

              {oppAnswerLocked && (
                <Chip
                  label={`${opponentPlayer?.username || 'Partner'} is Ready! ⚡`}
                  size="small"
                  sx={{ bgcolor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', fontWeight: 700, fontSize: '0.7rem' }}
                />
              )}
            </Box>
          )}
        </Box>
      ) : (
        /* ── FINISHED PHASE: COMPATIBILITY CERTIFICATE ───────────────── */
        <Box
          sx={{
            textAlign: 'center',
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            background: isDarkTheme
              ? 'linear-gradient(145deg, rgba(168, 85, 247, 0.15), rgba(236, 72, 153, 0.1))'
              : 'linear-gradient(145deg, #f8fafc, #ffffff)',
            border: isDarkTheme ? '1px solid rgba(168, 85, 247, 0.35)' : '1px solid #e2e8f0',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.3)'
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              mx: 'auto',
              mb: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: '#fff',
              fontSize: '2.5rem',
              boxShadow: '0 8px 24px rgba(168, 85, 247, 0.5)'
            }}
          >
            🔮
          </Box>

          <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.5rem', sm: '1.85rem' }, letterSpacing: '-0.02em', mb: 0.5 }}>
            {compRank.title}
          </Typography>
          <Chip
            label={`${compatibilityPct}% Compatibility Score`}
            sx={{
              fontWeight: 800,
              fontSize: '0.85rem',
              bgcolor: compRank.color,
              color: '#fff',
              mb: 1.5,
              px: 1
            }}
          />
          <Typography sx={{ color: isDarkTheme ? '#cbd5e1' : '#64748b', maxWidth: 460, mx: 'auto', mb: 3 }}>
            {compRank.desc} You matched on {matchesCount} out of {totalRounds} deep questions!
          </Typography>

          {/* Scores Breakdown Box */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 2,
              maxWidth: 420,
              mx: 'auto',
              mb: 3
            }}
          >
            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                background: isDarkTheme ? 'rgba(168, 85, 247, 0.15)' : '#f1f5f9',
                border: '1px solid rgba(168, 85, 247, 0.3)'
              }}
            >
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: isDarkTheme ? '#94a3b8' : '#64748b' }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 900, color: '#a855f7' }}>
                {p1Score} pts
              </Typography>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                background: isDarkTheme ? 'rgba(236, 72, 153, 0.15)' : '#f1f5f9',
                border: '1px solid rgba(236, 72, 153, 0.3)'
              }}
            >
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: isDarkTheme ? '#94a3b8' : '#64748b' }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 900, color: '#ec4899' }}>
                {p2Score} pts
              </Typography>
            </Box>
          </Box>

          {/* Round-by-Round Recap */}
          <Box sx={{ textAlign: 'left', mb: 3, maxHeight: 220, overflowY: 'auto', pr: 0.5 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', mb: 1, color: isDarkTheme ? '#e2e8f0' : '#1e293b' }}>
              📜 Question Highlights:
            </Typography>
            {roundHistory.map((rec, i) => {
              const targetP = String(rec.targetPlayerId) === p1Id ? player1 : player2;
              const guesserP = String(rec.targetPlayerId) === p1Id ? player2 : player1;
              return (
                <Box
                  key={i}
                  sx={{
                    p: 1.2,
                    mb: 1,
                    borderRadius: 2,
                    background: isDarkTheme ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                    border: `1px solid ${rec.isMatch ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.3)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      R{rec.roundNum}: {rec.question?.text?.replace('{target}', targetP?.username || 'Friend')}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: isDarkTheme ? '#94a3b8' : '#64748b' }}>
                      {targetP?.username}: "{rec.question?.options?.[rec.targetAnswer]}" • {guesserP?.username} guessed: "{rec.question?.options?.[rec.guesserAnswer]}"
                    </Typography>
                  </Box>
                  <Chip
                    label={rec.isMatch ? 'MATCH ✓' : 'DIFF ✗'}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      bgcolor: rec.isMatch ? '#10b981' : 'transparent',
                      color: rec.isMatch ? '#fff' : '#ef4444',
                      border: rec.isMatch ? 'none' : '1px solid #ef4444'
                    }}
                  />
                </Box>
              );
            })}
          </Box>

          {/* Rematch Button */}
          <Button
            variant="contained"
            onClick={handleRematch}
            startIcon={<ReplayIcon />}
            sx={{
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.95rem',
              py: 1.2,
              px: 4,
              borderRadius: 3,
              textTransform: 'none',
              boxShadow: '0 8px 24px rgba(168, 85, 247, 0.4)'
            }}
          >
            Play Rematch (New 100 Qs) 🔄
          </Button>
        </Box>
      )}
      </Box>

      {/* ── HOW TO PLAY DIALOG ───────────────────────────────────────── */}
      <Dialog
        open={showHowToPlay}
        onClose={() => setShowHowToPlay(false)}
        PaperProps={{
          sx: {
            bgcolor: isDarkTheme ? '#1e1b4b' : '#ffffff',
            color: isDarkTheme ? '#fff' : '#1e293b',
            borderRadius: 3,
            p: 1.5,
            maxWidth: 440
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.2rem', pb: 1 }}>
          🔮 How to Play "Who Knows Whom?"
        </DialogTitle>
        <DialogContent sx={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
          <Typography variant="body2" paragraph>
            <strong>1. Alternating Turns:</strong> Each round focuses on one player (the Target). The other player is the Guesser!
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>2. Honest Picks & Intuition:</strong> The Target picks their genuine, honest preference from 4 options. The Guesser tries to predict what the Target will choose.
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>3. Mind-Reader Points:</strong> If the Guesser predicts correctly, it's a <strong>MATCH!</strong> The Guesser earns <strong>+100 points</strong> and increases your team's compatibility meter!
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>4. 100 Non-Repeating Questions:</strong> Questions are randomly drawn from a curated bank of 100 questions and will never repeat during your match.
          </Typography>
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button
              variant="contained"
              onClick={() => setShowHowToPlay(false)}
              sx={{
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                color: '#fff',
                fontWeight: 700,
                borderRadius: 2
              }}
            >
              Got it, let's play! 🚀
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default WhoKnowsWhomGame;