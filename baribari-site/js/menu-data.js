/* Menu content, transcribed from the printed menus.
   Item format: [name, price, note, jain]  (jain = true when a Jain version is offered)
   To edit: change a name or price, or add a new row. The site rebuilds itself. */
window.BARI_MENU = [
  { id: "begin", label: "To Begin", sections: [
    { title: "Croissants", items: [
      ["Butter Croissant", 270], ["Pain au chocolate", 330], ["Veg Croissant Sandwich", 390]
    ]},
    { title: "Soup", note: "Single serve", items: [
      ["Roasted Tomato Basil", 240, "", true], ["Broccoli Almond Cappuccino", 290, "", true],
      ["French Onion Soup", 280], ["Clear Noodle Soup", 240, "", true], ["Khow suey", 390],
      ["Cheesy jalapeño", 360, "", true], ["Hot and Sour", 310, "", true], ["Malisan Green", 280, "", true]
    ]}
  ]},
  { id: "plates", label: "Small Plates", sections: [
    { title: "Healthy Recipe", items: [
      ["Garlic Broccoli", 450, "350gm"], ["Sautéed Veggies", 430, "350gm", true],
      ["Makhana Bhel", 520, "280gm", true],
      ["Mezze Platter", 960, "A spread of hummus, guacamole, muhammara, breads and sautéed veggies"]
    ]},
    { title: "Small Plates", items: [
      ["Mushroom Crostini", 580], ["Avocado Crostini", 650], ["Bruschetta", 430, "5pc", true],
      ["Lotus Stem", 590, "300gm"], ["Mexican Fiesta", 470, "", true], ["Exotic Garlic Bread", 410, "5pc"],
      ["Cheesy Garlic Bread", 390, "5pc"], ["Golden-Fried Cheese Balls", 450, "6pc", true],
      ["Tasty Tacos", 490, "4pc", true], ["Pesto Paneer", 550, "8pc"]
    ]},
    { title: "Quick Bites and Fries", items: [
      ["Salted French Fries", 320], ["Peri Peri Fries", 450], ["Buttery Garlic Fries", 470], ["Cheesy Nachos", 430, "", true]
    ]}
  ]},
  { id: "ghar", label: "Ghar ki Bari", sections: [
    { title: "Starters", items: [
      ["Tandoor Corner", 680, "12pc. A mix of achari paneer, stuffed mushrooms, dahi ke kebab and hariyali paneer"],
      ["The Comfort Duo", 720, "Cheese Naan served with a warm red gravy", true],
      ["Dal Makhani Fondue", 720, "", true]
    ]},
    { title: "Indian Mains", note: "300gm", items: [
      ["Lasooni Palak Burrata", 690], ["Paneer Tikka Masala", 650, "", true], ["Kaju Curry, Spicy", 670],
      ["Sham Sabera", 690, "", true], ["Cheese Butter Masala", 680, "", true], ["Malai Kofta", 610, "", true],
      ["Amritsari Veg", 590, "", true], ["Paneer Zafran", 670, "", true], ["Diwani Hadni", 620, "", true],
      ["Bhuna Mitti Vegetables", 630, "", true]
    ]},
    { title: "Classics", note: "300gm", items: [["Dal Makhani", 460], ["Dal Tadka", 330], ["Jeera Rice", 280]] },
    { title: "Select your bread pairing", items: [
      ["Tandoor Classics", 120, "Tandoori Roti"], ["Traditional Naans", 160, "Naan, Lachha Paratha"],
      ["Flavoured Naans", 220, "Garlic Naan, Hariyali Naan"],
      ["Specialty Breads", 290, "Rumali Roti, Cheese Naan, Cheese Garlic Naan, Masala Cheese Garlic Naan"]
    ]}
  ]}
];
