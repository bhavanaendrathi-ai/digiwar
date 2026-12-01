
const outfitForm = document.getElementById("outfitForm");
const imageInput = document.getElementById("outfitImages");
const previewGrid = document.getElementById("previewGrid");
const outfitGrid = document.getElementById("outfitGrid");
const emptyState = document.getElementById("emptyState");

let selectedImages = [];
let currentFilter = "all";

let outfits = JSON.parse(localStorage.getItem("savedOutfits")) || [];

// SAVE OUTFITS

function saveOutfits() {

    try {

        localStorage.setItem("savedOutfits", JSON.stringify(outfits));
        return true;

    } catch (error) {

        alert("Storage is full. Try smaller or fewer images.");
        return false;

    }

}

// COMPRESS IMAGES

function compressImage(file) {

    return new Promise(function(resolve, reject) {

        const reader = new FileReader();

        reader.onload = function(event) {

            const image = new Image();

            image.onload = function() {

                const canvas = document.createElement("canvas");

                const maxSize = 700;

                let width = image.width;
                let height = image.height;

                if (width > height && width > maxSize) {

                    height = height * maxSize / width;
                    width = maxSize;

                } else if (height > maxSize) {

                    width = width * maxSize / height;
                    height = maxSize;

                }

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.drawImage(image, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", 0.7));

            };

            image.onerror = reject;
            image.src = event.target.result;

        };

        reader.onerror = reject;

        reader.readAsDataURL(file);

    });

}

// OPEN CREATOR

function openCreator() {

    document.querySelector(".add-container").scrollIntoView({
        behavior: "smooth"
    });

}

// IMAGE UPLOAD

imageInput.addEventListener("change", function() {

    const files = Array.from(imageInput.files);

    const validFiles = files.filter(function(file) {
        return file.type.startsWith("image/");
    });

    if (validFiles.length !== files.length) {
        alert("Please select image files only.");
    }

    if (selectedImages.length + validFiles.length > 6) {

        alert("You can upload a maximum of 6 pictures.");

        imageInput.value = "";
        return;

    }

    selectedImages = selectedImages.concat(validFiles);

    imageInput.value = "";

    displayPreview();

});

// IMAGE PREVIEW

function displayPreview() {

    previewGrid.innerHTML = "";

    selectedImages.forEach(function(file, index) {

        const reader = new FileReader();

        reader.onload = function(event) {

            const item = document.createElement("div");

            item.className = "preview-item";

            const image = document.createElement("img");

            image.src = event.target.result;

            const removeButton = document.createElement("button");

            removeButton.className = "remove-preview";
            removeButton.textContent = "×";
            removeButton.type = "button";

            removeButton.addEventListener("click", function() {

                selectedImages.splice(index, 1);

                displayPreview();

            });

            item.appendChild(image);
            item.appendChild(removeButton);

            previewGrid.appendChild(item);

        };

        reader.readAsDataURL(file);

    });

}

// SAVE OUTFIT

outfitForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("outfitName").value.trim();

    const category = document.getElementById("outfitCategory").value;

    const description = document.getElementById("outfitDescription").value.trim();

    if (selectedImages.length === 0) {

        alert("Please upload at least one picture.");

        return;

    }

    const submitButton = outfitForm.querySelector(".save-button");

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {

        const imageData = await Promise.all(

            selectedImages.map(function(file) {
                return compressImage(file);
            })

        );

        const newOutfit = {

            id: Date.now(),

            name: name,

            category: category,

            description: description,

            images: imageData,

            favorite: false

        };

        outfits.push(newOutfit);

        if (saveOutfits()) {

            outfitForm.reset();

            selectedImages = [];

            previewGrid.innerHTML = "";

            displayOutfits();

            alert("Your outfit has been saved!");

        } else {

            outfits.pop();

        }

    } catch (error) {

        alert("Unable to process images. Please try again.");

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Save Outfit";

    }

});

// CLEAR FORM

outfitForm.addEventListener("reset", function() {

    selectedImages = [];

    previewGrid.innerHTML = "";

    document.getElementById("formMessage").textContent = "";

});

// DISPLAY OUTFITS

function displayOutfits() {

    outfitGrid.innerHTML = "";

    document.getElementById("totalOutfits").textContent = outfits.length;

    document.getElementById("favoriteOutfits").textContent =
        outfits.filter(function(outfit) {
            return outfit.favorite;
        }).length;

    let filteredOutfits = outfits;

    if (currentFilter === "favorite") {

        filteredOutfits = outfits.filter(function(outfit) {
            return outfit.favorite;
        });

    }

    if (filteredOutfits.length === 0) {

        emptyState.style.display = "block";

        if (currentFilter === "favorite" && outfits.length > 0) {

            emptyState.querySelector("h3").textContent = "No favourite outfits yet";

            emptyState.querySelector("p").textContent =
                "Tap the heart to add outfits to your favourites.";

        } else {

            emptyState.querySelector("h3").textContent = "No outfits created yet";

            emptyState.querySelector("p").textContent =
                "Your personal lookbook starts here.";

        }

    } else {

        emptyState.style.display = "none";

    }

    filteredOutfits.forEach(function(outfit) {

        const card = document.createElement("div");

        card.className = "outfit-card";

        // IMAGE COLLAGE

        const collage = document.createElement("div");

        collage.className = "outfit-collage";

        outfit.images.forEach(function(src) {

            const image = document.createElement("img");

            image.src = src;
            image.alt = outfit.name;

            collage.appendChild(image);

        });

        // OUTFIT DETAILS

        const info = document.createElement("div");

        info.className = "outfit-info";

        const details = document.createElement("div");

        const title = document.createElement("h3");

        title.textContent = outfit.name;

        const category = document.createElement("p");

        category.className = "outfit-category";

        category.textContent = outfit.category;

        const description = document.createElement("p");

        description.className = "outfit-category";

        description.textContent = outfit.description || "";

        details.appendChild(title);
        details.appendChild(category);
        details.appendChild(description);

        // ACTION BUTTONS

        const actions = document.createElement("div");

        actions.className = "outfit-actions";

        const favoriteButton = document.createElement("button");

        favoriteButton.className = "favorite-btn";

        favoriteButton.textContent = outfit.favorite ? "♥" : "♡";

        favoriteButton.title = "Toggle favourite";

        favoriteButton.addEventListener("click", function() {

            toggleFavorite(outfit.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "×";

        deleteButton.title = "Delete outfit";

        deleteButton.addEventListener("click", function() {

            deleteOutfit(outfit.id);

        });

        actions.appendChild(favoriteButton);
        actions.appendChild(deleteButton);

        info.appendChild(details);
        info.appendChild(actions);

        card.appendChild(collage);
        card.appendChild(info);

        outfitGrid.appendChild(card);

    });

}

// FAVOURITES

function toggleFavorite(id) {

    const previousOutfits = outfits;

    outfits = outfits.map(function(outfit) {

        if (outfit.id === id) {

            outfit.favorite = !outfit.favorite;

        }

        return outfit;

    });

    if (saveOutfits()) {

        displayOutfits();

    } else {

        outfits = previousOutfits;

    }

}

// DELETE OUTFIT

function deleteOutfit(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this outfit?"
    );

    if (!confirmation) {
        return;
    }

    const previousOutfits = outfits;

    outfits = outfits.filter(function(outfit) {

        return outfit.id !== id;

    });

    if (saveOutfits()) {

        displayOutfits();

    } else {

        outfits = previousOutfits;

    }

}

// FILTER BUTTONS

document.querySelectorAll(".filter-btn").forEach(function(button) {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayOutfits();

    });

});

// INITIAL DISPLAY

displayOutfits();
