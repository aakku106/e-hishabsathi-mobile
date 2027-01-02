import { useSettingsStore } from "@/store/settings.store";

const translations: Record<string, string> = {
  "Sales|बिक्री": "Sales",
  "Buy|किन्नुहोस्": "Buy",
  "Stock|स्टक": "Stock",
  "Stock In|स्टक इन": "Stock In",
  "History|इतिहास": "History",
  "Udharo|उधारो": "Udharo",
  "Dashboard|ड्यासबोर्ड": "Dashboard",
  "Setting|सेटिङ": "Setting",
  "Add a new sale|नयाँ बिक्री थप्नुहोस्": "Add a new sale",
  "Add a new purchase|नयाँ खरिद थप्नुहोस्": "Add a new purchase",
  "Track money owed to you|तपाईंलाई तिर्न बाँकी रकम ट्र्याक गर्नुहोस्":
    "Track money owed to you",
  "Track what you buy for your shop|पसलका खरिदहरू ट्र्याक गर्नुहोस्":
    "Track what you buy for your shop",
  "Products|उत्पादनहरू": "Products",
  "Product|उत्पादन": "Product",
  "Category|वर्ग": "Category",
  "Search products|उत्पादन खोज्नुहोस्": "Search products",
  "Quantity|परिमाण": "Quantity",
  "Price|मूल्य": "Price",
  "Cost Price|लागत मूल्य": "Cost Price",
  "Selling Price|बिक्री मूल्य": "Selling Price",
  "Supplier (optional)|आपूर्तिकर्ता (वैकल्पिक)": "Supplier (optional)",
  "Add row|पङ्क्ति थप्नुहोस्": "Add row",
  "Save stock in|स्टक इन सुरक्षित गर्नुहोस्": "Save stock in",
  "Update price|मूल्य अद्यावधिक गर्नुहोस्": "Update price",
  "Keep existing price|पुरानै मूल्य राख्नुहोस्": "Keep existing price",
  "Go back|पछाडि जानुहोस्": "Go back",
  "Recent deliveries|हालका डेलिभरीहरू": "Recent deliveries",
  "No deliveries yet. Use Stock In to record a delivery.|अहिलेसम्म कुनै डेलिभरी छैन। डेलिभरी रेकर्ड गर्न स्टक इन प्रयोग गर्नुहोस्।":
    "No deliveries yet. Use Stock In to record a delivery.",
  "Name|नाम": "Name",
  "Amount|रकम": "Amount",
  "Supplier|आपूर्तिकर्ता": "Supplier",
  "Phone Number|फोन नम्बर": "Phone Number",
  "Due Date|भुक्तानी मिति": "Due Date",
  "More|थप": "More",
  "Add Product|उत्पादन थप्नुहोस्": "Add Product",
  "Save Buy|खरिद सुरक्षित गर्नुहोस्": "Save Buy",
  "Save entry|प्रविष्टि सुरक्षित गर्नुहोस्": "Save entry",
  "Reset|रिसेट": "Reset",
  "Could not save the setting|सेटिङ सुरक्षित गर्न सकिएन":
    "Could not save the setting",
  "Please try again.|कृपया फेरि प्रयास गर्नुहोस्": "Please try again.",
  "Total Amount|कुल रकम": "Total Amount",
  "Recent Buys|हालका खरिदहरू": "Recent Buys",
  "Recent udharo|हालका उधारोहरू": "Recent udharo",
  "Dashboard period|ड्यासबोर्ड अवधि": "Dashboard period",
  "Today|आज": "Today",
  "This Week|यो हप्ता": "This Week",
  "This Month|यो महिना": "This Month",
  "This Year|यो वर्ष": "This Year",
  "Income vs Spend|आम्दानी र खर्च": "Income vs Spend",
  "Business Trend|व्यवसाय प्रवृत्ति": "Business Trend",
  "Income|आम्दानी": "Income",
  "Spend|खर्च": "Spend",
  "Month|महिना": "Month",
  "Year|वर्ष": "Year",
  "Total Sales|कुल बिक्री": "Total Sales",
  "Total Buys|कुल खरिद": "Total Buys",
  "Total Udharo|कुल उधारो": "Total Udharo",
  "Total Profit|कुल नाफा": "Total Profit",
  "Some sales have unknown cost; profit counts them as zero cost|केही बिक्रीको लागत थाहा छैन; नाफामा त्यसलाई शून्य लागत मानिएको छ":
    "Some sales have unknown cost; profit counts them as zero cost",
  "Select an in-stock batch|स्टकमा भएको ब्याच छान्नुहोस्": "Select an in-stock batch",
  "Add remaining from another batch|बाँकी परिमाण अर्को ब्याचबाट थप्नुहोस्":
    "Add remaining from another batch",
  "No supplier|आपूर्तिकर्ता छैन": "No supplier",
  "Received|प्राप्त मिति": "Received",
  "Entries|प्रविष्टिहरू": "Entries",
  "Total|कुल": "Total",
  "Recent sales|हालका बिक्रीहरू": "Recent sales",
  "Item|वस्तु": "Item",
  "Listening|सुन्दै": "Listening",
  "AI Voice|AI आवाज": "AI Voice",
  "Speak now|अहिले बोल्नुहोस्": "Speak now",
  "Fill with voice|आवाजद्वारा भर्नुहोस्": "Fill with voice",
  "AI assistant|AI सहायक": "AI assistant",
  "Show the floating AI button on this page|यो पृष्ठमा तैरने AI सहायक बटन देखाउनुहोस्": "Show the floating AI button on this page",
  "AI voice entry|AI आवाज प्रविष्टि": "AI voice entry",
  "Show the AI Voice button on this form|यो फारममा AI आवाज बटन देखाउनुहोस्": "Show the AI Voice button on this form",
  "This restores the default settings shared by every page|यसले सबै पृष्ठका साझा सेटिङहरू पूर्वनिर्धारणमा फर्काउँछ": "This restores the default settings shared by every page",
  "Show recent sales|हालका बिक्रीहरू देखाउनुहोस्": "Show recent sales",
  "Show the recent sales list on this page|यो पृष्ठमा हालका बिक्रीहरूको सूची देखाउनुहोस्": "Show the recent sales list on this page",
  "Sale saved|बिक्री सुरक्षित भयो": "Sale saved",
  "Udharo sale saved|उधारो बिक्री सुरक्षित भयो": "Udharo sale saved",
  "Sound feedback|ध्वनि प्रतिक्रिया": "Sound feedback",
  "Play a sound after a sale is saved|बिक्री सुरक्षित भएपछि ध्वनि बजाउनुहोस्": "Play a sound after a sale is saved",
  "Visual feedback|दृश्य प्रतिक्रिया": "Visual feedback",
  "Show a success animation after a sale is saved|बिक्री सुरक्षित भएपछि सफलताको एनिमेसन देखाउनुहोस्": "Show a success animation after a sale is saved",
  "Show recent buys|हालका खरिदहरू देखाउनुहोस्": "Show recent buys",
  "Show the recent buys list on this page|यो पृष्ठमा हालका खरिदहरूको सूची देखाउनुहोस्": "Show the recent buys list on this page",
  "Show recent deliveries|हालका डेलिभरीहरू देखाउनुहोस्": "Show recent deliveries",
  "Show the recent deliveries list on this page|यो पृष्ठमा हालका डेलिभरीहरूको सूची देखाउनुहोस्": "Show the recent deliveries list on this page",
  "Recent deliveries are hidden in Settings|सेटिङमा हालका डेलिभरीहरू लुकाइएका छन्": "Recent deliveries are hidden in Settings",
  "Show recent udharo|हालका उधारोहरू देखाउनुहोस्": "Show recent udharo",
  "Show the recent udharo list on this page|यो पृष्ठमा हालका उधारोहरूको सूची देखाउनुहोस्": "Show the recent udharo list on this page",
  "Reset to default|पुनर्सेट गर्नुहोस्": "Reset to default",
  "This restores the default settings for this page|यो पृष्ठका सेटिङहरू पूर्वनिर्धारणमा फर्काइन्छ": "This restores the default settings for this page",
  "Cancel|रद्द": "Cancel",
  "This product is not in Inventory|यो उत्पादन इन्भेन्टरीमा छैन": "This product is not in Inventory",
  "Only products in Inventory can be sold|इन्भेन्टरीमा रहेका उत्पादन मात्र बेच्न सकिन्छ": "Only products in Inventory can be sold",
  "Enter Quantity|परिमाण लेख्नुहोस्": "Enter Quantity",
  "Enter Product name|उत्पादनको नाम लेख्नुहोस्": "Enter Product name",
  "Enter Price|मूल्य लेख्नुहोस्": "Enter Price",
  "Enter Supplier name|आपूर्तिकर्ताको नाम लेख्नुहोस्": "Enter Supplier name",
  "Enter Name|नाम लेख्नुहोस्": "Enter Name",
  "Enter phone number|फोन नम्बर लेख्नुहोस्": "Enter phone number",
  "Select extra detail|थप विवरण छान्नुहोस्": "Select extra detail",
  "People|मानिस": "People",
  "Overdue|म्याद नाघेको": "Overdue",
  "No purchases yet. Add your first entry above.|अहिलेसम्म खरिद छैन। माथि पहिलो प्रविष्टि थप्नुहोस्।":
    "No purchases yet. Add your first entry above.",
  "No udharo entries yet. Add your first one above.|अहिलेसम्म उधारो प्रविष्टि छैन। माथि पहिलो थप्नुहोस्।":
    "No udharo entries yet. Add your first one above.",
  "Currently|हाल": "Currently",
  "Best month|उत्कृष्ट महिना": "Best month",
  "No data yet|अहिलेसम्म डेटा छैन": "No data yet",
  "No sales data yet|अहिलेसम्म बिक्री डेटा छैन": "No sales data yet",
  "on|चालु": "on",
  "off|बन्द": "off",
  "Batch details|ब्याच विवरण": "Batch details",
  "Not set|सेट गरिएको छैन": "Not set",
  "Stock value|स्टक मूल्य": "Stock value",
  "Reason|कारण": "Reason",
  "Retry|फेरि प्रयास गर्नुहोस्": "Retry",
  "Other|अन्य": "Other",
  "Damaged|बिग्रिएको": "Damaged",
  "Lost or stolen|हराएको वा चोरिएको": "Lost or stolen",
  "Returned to supplier|आपूर्तिकर्तालाई फिर्ता": "Returned to supplier",
  "Typing mistake|टाइप गर्दाको गल्ती": "Typing mistake",
  "Miscounted|गलत गणना": "Miscounted",
  "Wrong bill|गलत बिल": "Wrong bill",
  "Cost corrected|लागत सुधारियो": "Cost corrected",
  "Quantity corrected|परिमाण सुधारियो": "Quantity corrected",
  "Stock removed|स्टक हटाइयो": "Stock removed",
  "unit|इकाइ": "unit",
  "units|इकाइहरू": "units",
  "used|प्रयोग भएको": "used",
  "Corrections|सुधारहरू": "Corrections",
  "Sold|बिक्री भएको": "Sold",
  "Removed|हटाइएको": "Removed",
  "Current stock|हालको स्टक": "Current stock",
  "Received quantity|प्राप्त परिमाण": "Received quantity",
  "Edit selling price|बिक्री मूल्य सम्पादन गर्नुहोस्": "Edit selling price",
  "Changes apply to later sales only.|परिवर्तन पछिका बिक्रीमा मात्र लागू हुन्छ।":
    "Changes apply to later sales only.",
  "Save selling price|बिक्री मूल्य सुरक्षित गर्नुहोस्": "Save selling price",
  "Save correction|सुधार सुरक्षित गर्नुहोस्": "Save correction",
  "Correction saved|सुधार सुरक्षित भयो": "Correction saved",
  "Selling price updated. Earlier sales keep their recorded price.|बिक्री मूल्य अद्यावधिक भयो। पहिलेका बिक्रीले दर्ता भएको मूल्य राख्छन्।":
    "Selling price updated. Earlier sales keep their recorded price.",
  "Selling price must be zero or more|बिक्री मूल्य शून्य वा बढी हुनुपर्छ":
    "Selling price must be zero or more",
  "No changes to save|सुरक्षित गर्न परिवर्तन छैन": "No changes to save",
  "Could not update the selling price. Please try again.|बिक्री मूल्य अद्यावधिक गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।":
    "Could not update the selling price. Please try again.",
  "Cost price must be zero or more|लागत मूल्य शून्य वा बढी हुनुपर्छ":
    "Cost price must be zero or more",
  "Quantity must be zero or more|परिमाण शून्य वा बढी हुनुपर्छ":
    "Quantity must be zero or more",
  "Quantity must be greater than zero|परिमाण शून्यभन्दा बढी हुनुपर्छ":
    "Quantity must be greater than zero",
  "Enter a corrected cost or quantity|सुधारिएको लागत वा परिमाण लेख्नुहोस्":
    "Enter a corrected cost or quantity",
  "Choose a delivery to correct|सुधार गर्न डेलिभरी छान्नुहोस्":
    "Choose a delivery to correct",
  "Choose a correction reason|सुधारको कारण छान्नुहोस्":
    "Choose a correction reason",
  "Choose a removal reason|हटाउने कारण छान्नुहोस्": "Choose a removal reason",
  "Describe the reason for Other|अन्यको कारण लेख्नुहोस्":
    "Describe the reason for Other",
  "This batch has already used both cost corrections|यो ब्याचले दुवै लागत सुधार प्रयोग गरिसक्यो":
    "This batch has already used both cost corrections",
  "This delivery line has already used both quantity corrections|यो डेलिभरी लाइनले दुवै परिमाण सुधार प्रयोग गरिसक्यो":
    "This delivery line has already used both quantity corrections",
  "Could not save the correction. Please try again.|सुधार सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।":
    "Could not save the correction. Please try again.",
  "Enter a quantity to remove|हटाउने परिमाण लेख्नुहोस्":
    "Enter a quantity to remove",
  "Cannot remove more than the current stock|हालको स्टकभन्दा बढी हटाउन सकिँदैन":
    "Cannot remove more than the current stock",
  "Stock removal saved|स्टक हटाइएको सुरक्षित भयो": "Stock removal saved",
  "Could not remove stock. Please try again.|स्टक हटाउन सकिएन। कृपया फेरि प्रयास गर्नुहोस्।":
    "Could not remove stock. Please try again.",
  "Cost corrections left|लागत सुधार बाँकी": "Cost corrections left",
  "Delivery line corrections left|डेलिभरी लाइन सुधार बाँकी":
    "Delivery line corrections left",
  "Each delivery line has its own 2-correction limit. Select a delivery to see what remains.|प्रत्येक डेलिभरी लाइनको आ-आफ्नो २ सुधार सीमा छ। बाँकी हेर्न डेलिभरी छान्नुहोस्।":
    "Each delivery line has its own 2-correction limit. Select a delivery to see what remains.",
  "No sale yet — corrections are unlimited.|अहिलेसम्म कुनै बिक्री छैन — सुधार असीमित छन्।":
    "No sale yet — corrections are unlimited.",
  "Saving cost and quantity together uses one of each allowance.|लागत र परिमाण सँगै सुरक्षित गर्दा प्रत्येकको एक अवसर प्रयोग हुन्छ।":
    "Saving cost and quantity together uses one of each allowance.",
  "Entering a missing cost for the first time is free.|पहिलो पटक हराएको लागत राख्दा सुधार गणना हुँदैन।":
    "Entering a missing cost for the first time is free.",
  "Corrected cost price|सुधारिएको लागत मूल्य": "Corrected cost price",
  "Leave blank to keep current|हालको राख्न खाली छोड्नुहोस्":
    "Leave blank to keep current",
  "Corrected received quantity|सुधारिएको प्राप्त परिमाण":
    "Corrected received quantity",
  "Choose delivery line|डेलिभरी लाइन छान्नुहोस्": "Choose delivery line",
  "No deliveries for this batch.|यो ब्याचका लागि कुनै डेलिभरी छैन।":
    "No deliveries for this batch.",
  "Describe the reason|कारण लेख्नुहोस्": "Describe the reason",
  "Required for Other|अन्यका लागि आवश्यक": "Required for Other",
  "Only Other needs a note.|अन्य छान्दा मात्र नोट आवश्यक हुन्छ।":
    "Only Other needs a note.",
  "Remove stock|स्टक हटाउनुहोस्": "Remove stock",
  "Removal does not change profit or COGS because it creates no sale or purchase. Stock units and stock value drop by removed quantity × batch cost. Purchase and tax totals stay unchanged, low stock may be triggered, and removed quantity lowers the minimum received quantity allowed for corrections.|हटाउँदा कुनै बिक्री वा खरिद नबन्ने हुँदा नाफा वा COGS परिवर्तन हुँदैन। स्टक इकाइ र स्टक मूल्य हटाइएको परिमाण × ब्याच लागतले घट्छ। खरिद र कर कुल परिवर्तन हुँदैन, कम स्टक देखा पर्न सक्छ, र हटाइएको परिमाणले सुधारका लागि अनुमति दिइएको न्यूनतम प्राप्त परिमाण घटाउँछ।":
    "Removal does not change profit or COGS because it creates no sale or purchase. Stock units and stock value drop by removed quantity × batch cost. Purchase and tax totals stay unchanged, low stock may be triggered, and removed quantity lowers the minimum received quantity allowed for corrections.",
  "Quantity to remove|हटाउने परिमाण": "Quantity to remove",
  "Deliveries|डेलिभरीहरू": "Deliveries",
  "Every delivery for this batch is listed.|यो ब्याचको प्रत्येक डेलिभरी सूचीबद्ध छ।":
    "Every delivery for this batch is listed.",
  "quantity corrections used|परिमाण सुधार प्रयोग भएको":
    "quantity corrections used",
  "Audit history|अडिट इतिहास": "Audit history",
  "Append-only record of corrections and removals.|सुधार र हटाइएका घटनाहरूको अपरिवर्तनीय रेकर्ड।":
    "Append-only record of corrections and removals.",
  "No corrections or removals yet.|अहिलेसम्म कुनै सुधार वा हटाइएको छैन।":
    "No corrections or removals yet.",
  "Could not load batch history|ब्याच इतिहास लोड गर्न सकिएन":
    "Could not load batch history",
  "Unknown error|अज्ञात त्रुटि": "Unknown error",
  "Batch not found|ब्याच भेटिएन": "Batch not found",
};

export function translate(text: string, language: "en" | "np"): string {
  if (language === "en") return text;
  const match = Object.entries(translations).find(([key]) =>
    key.startsWith(`${text}|`),
  );
  return match?.[0].split("|")[1] ?? text;
}

export function useCopy() {
  const language = useSettingsStore((state) => state.language);
  return { language, t: (text: string) => translate(text, language) };
}
