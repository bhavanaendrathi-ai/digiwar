
const clothes = JSON.parse(localStorage.getItem("clothes")) || [];
let savedOutfits = JSON.parse(localStorage.getItem("savedOutfits")) || [];

const selects = {
    top: document.getElementById("topSelect"),
    bottom: document.getElementById("bottomSelect"),
    dress: document.getElementById("dressSelect"),
    shoes: document.getElementById("shoesSelect"),
    accessories: document.getElementById("accessoriesSelect")
};

const preview = {
    top: document.getElementById("previewTop"),
    bottom: document.getElementById("previewBottom"),
    dress: document.getElementById("previewDress"),
    shoes: document.getElementById("previewShoes"),
    accessories: document.getElementById("previewAccessories")
};

const placeholders = {
    top: document.getElementById("topPlaceholder"),
    bottom: document.getElementById("bottomPlaceholder"),
    dress: document.getElementById("dressPlaceholder"),
    shoes: document.getElementById("shoesPlaceholder"),
    accessories: document.getElementById("accessoriesPlaceholder")
};

const categories = {
    top: ["top", "shirt", "t-shirt", "tshirt", "blouse"],
    bottom: ["bottom", "jeans", "pants", "trousers", "skirt", "shorts"],
    dress: ["dress", "traditional wear", "kurti", "saree"],
    shoes: ["shoes", "footwear"],
    accessories: ["accessories", "accessory"]
};

const message = document.getElementById("message");

function getCategory(item) {
    return item.category.toLowerCase().trim();
}

function getItems(type) {
    return clothes.filter(function(item) {
        return categories[type].includes(getCategory(item));
    });
}

function fillSelect(select, items) {
    items.forEach(function(item) {
        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.name;

        select.appendChild(option);
    });
}

fillSelect(selects.top, getItems("top"));
fillSelect(selects.bottom, getItems("bottom"));
fillSelect(selects.dress, getItems("dress"));
fillSelect(selects.shoes, getItems("shoes"));
fillSelect(selects.accessories, getItems("accessories"));

function getClothing(id) {
    return clothes.find(function(item) {
        return String(item.id) === String(id);
    });
}

function updatePreview() {
    Object.keys(selects).forEach(function(key) {
        const item = getClothing(selects[key].value);

        if (item && item.image) {
            preview[key].src = item.image;
            preview[key].classList.add("show");
            placeholders[key].classList.add("hide");
        } else {
            preview[key].src = "";
            preview[key].classList.remove("show");
            placeholders[key].classList.remove("hide");
        }
    });
}

Object.values(selects).forEach(function(select) {
    select.addEventListener("change", updatePreview);
});

function getSelectedItems() {
    return {
        top: selects.top.value,
        bottom: selects.bottom.value,
        dress: selects.dress.value,
        shoes: selects.shoes.value,
        accessories: selects.accessories.value
    };
}

function selectRandom(select, items) {
    if (items.length === 0) {
        select.value = "";
        return;
    }

    const randomItem = items[Math.floor(Math.random() * items.length)];

    select.value = String(randomItem.id);
}

function randomOutfit() {
    const dresses = getItems("dress");

    selects.top.value = "";
    selects.bottom.value = "";
    selects.dress.value = "";

    if (dresses.length > 0 && Math.random() < 0.5) {
        selectRandom(selects.dress, dresses);
    } else {
        selectRandom(selects.top, getItems("top"));
        selectRandom(selects.bottom, getItems("bottom"));
    }

    selectRandom(selects.shoes, getItems("shoes"));
    selectRandom(selects.accessories, getItems("accessories"));

    updatePreview();
}

document.getElementById("randomBtn").addEventListener("click", randomOutfit);

function tryStyle(style) {
    selects.top.value = "";
    selects.bottom.value = "";
    selects.dress.value = "";

    if (style === "traditional") {
        const traditional = clothes.filter(function(item) {
            return getCategory(item) === "traditional wear";
        });

        selectRandom(selects.dress, traditional);
    } else if (style === "soft") {
        selectRandom(selects.top, getItems("top"));
        selectRandom(selects.bottom, getItems("bottom"));
    } else {
        selectRandom(selects.top, getItems("top"));
        selectRandom(selects.bottom, getItems("bottom"));
    }

    selectRandom(selects.shoes, getItems("shoes"));
    selectRandom(selects.accessories, getItems("accessories"));

    updatePreview();

    document.getElementById("outfitBuilder").scrollIntoView({
        behavior: "smooth"
    });
}

document.querySelectorAll(".inspiration-btn").forEach(function(button) {
    button.addEventListener("click", function() {
        tryStyle(button.dataset.style);
    });
});

function saveOutfit() {
    const name = document.getElementById("outfitName").value.trim();
    const items = getSelectedItems();

    if (name === "") {
        message.textContent = "Please give your outfit a name.";
        return;
    }

    const hasItems = Object.values(items).some(function(id) {
        return id !== "";
    });

    if (!hasItems) {
        message.textContent = "Please select at least one clothing item.";
        return;
    }

    const outfit = {
        id: Date.now(),
        name: name,
        items: items
    };

    savedOutfits.push(outfit);

    localStorage.setItem("savedOutfits", JSON.stringify(savedOutfits));

    document.getElementById("outfitName").value = "";

    message.textContent = "Your outfit has been saved!";

    displaySavedOutfits();
}

document.getElementById("saveOutfitBtn").addEventListener("click", saveOutfit);

function displaySavedOutfits() {
    const container = document.getElementById("savedOutfitsContainer");

    container.innerHTML = "";

    if (savedOutfits.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No saved outfits yet. Create your first look!
            </p>
        `;
        return;
    }

    savedOutfits.forEach(function(outfit) {
        const card = document.createElement("div");
        card.className = "saved-outfit-card";

        const title = document.createElement("h3");
        title.textContent = outfit.name;

        const itemsContainer = document.createElement("div");
        itemsContainer.className = "saved-outfit-items";

        Object.values(outfit.items).forEach(function(id) {
            const item = getClothing(id);

            if (item) {
                const tag = document.createElement("span");
                tag.textContent = item.name;

                itemsContainer.appendChild(tag);
            }
        });

        const actions = document.createElement("div");
        actions.className = "saved-outfit-actions";

        const wearButton = document.createElement("button");
        wearButton.textContent = "Wear this";

        wearButton.addEventListener("click", function() {
            loadOutfit(outfit);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteOutfit(outfit.id);
        });

        actions.appendChild(wearButton);
        actions.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(itemsContainer);
        card.appendChild(actions);

        container.appendChild(card);
    });
}

function loadOutfit(outfit) {
    Object.keys(selects).forEach(function(key) {
        selects[key].value = outfit.items[key] || "";
    });

    updatePreview();

    document.getElementById("outfitBuilder").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteOutfit(id) {
    savedOutfits = savedOutfits.filter(function(outfit) {
        return outfit.id !== id;
    });

    localStorage.setItem("savedOutfits", JSON.stringify(savedOutfits));

    displaySavedOutfits();
}

displaySavedOutfits();
updatePreview();
