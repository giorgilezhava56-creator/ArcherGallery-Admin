



// ==========================================
// ARCHER9 GALLERY - ADMIN PANEL
// ASP.NET CORE API + SQL SERVER
// ==========================================

const API_BASE_URL = "http://localhost:5091";
const API_URL = `${API_BASE_URL}/api/Photos`;

// ==========================================
// DOM ELEMENTS
// ==========================================

const uploadButton = document.getElementById("uploadButton");
const closeModalButton = document.getElementById("closeModal");
const cancelModalButton = document.getElementById("cancelModal");

const photoForm = document.getElementById("photoForm");
const photoFile = document.getElementById("photoFile");

const uploadArea = document.getElementById("uploadArea");
const imagePreview = document.getElementById("imagePreview");
const previewImage = document.getElementById("previewImage");

const photoTitle = document.getElementById("photoTitle");
const photoDescription = document.getElementById("photoDescription");
const photoCategory = document.getElementById("photoCategory");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const adminPhotoList = document.getElementById("adminPhotoList");
const emptyState = document.getElementById("emptyState");

const totalPhotos = document.getElementById("totalPhotos");
const totalCategories = document.getElementById("totalCategories");
const recentUploads = document.getElementById("recentUploads");
const adminPhotoCount = document.getElementById("adminPhotoCount");

const modal = document.getElementById("uploadModal");

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

const photosSection = document.getElementById("photos");
const logoutButton = document.getElementById("logoutBtn");

// ==========================================
// VARIABLES
// ==========================================

let photos = [];

let editingPhotoId = null;
let selectedImage = null;

// ==========================================
// IMAGE URL HELPER
// ==========================================

function getImageUrl(imageUrl) {

    if (!imageUrl) return "";

    if (imageUrl.startsWith("http")) {
        return imageUrl;
    }

    return `${API_BASE_URL}${imageUrl}`;
}

// ==========================================
// LOAD PHOTOS FROM API
// ==========================================

async function loadPhotos() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load photos.");
        }

        const data = await response.json();

        photos = data.map(photo => ({
            ...photo,
            image: getImageUrl(photo.imageUrl),
            date: photo.createdAt
        }));

        renderPhotos();
        updateStatistics();

    } catch (error) {

        console.error("Could not load photos:", error);

        alert(
            "ფოტოების ჩატვირთვა ვერ მოხერხდა. შეამოწმეთ, ჩართულია თუ არა API სერვერი."
        );
    }
}

// ==========================================
// MODAL OPEN
// ==========================================

function openModal(photo = null) {

    if (!photoForm || !modal) {
        console.error("Modal or photo form was not found.");
        return;
    }

    photoForm.reset();

    selectedImage = null;
    editingPhotoId = null;

    if (imagePreview) {
        imagePreview.style.display = "none";
    }

    if (previewImage) {
        previewImage.src = "";
    }

    const submitButton = photoForm.querySelector(
        'button[type="submit"]'
    );

    if (photo) {

        editingPhotoId = photo.id;

        if (photoTitle) {
            photoTitle.value = photo.title || "";
        }

        if (photoDescription) {
            photoDescription.value = photo.description || "";
        }

        if (photoCategory) {
            photoCategory.value = photo.category || "";
        }

        if (photo.image && previewImage && imagePreview) {

            previewImage.src = photo.image;
            imagePreview.style.display = "block";

        }

        if (submitButton) {
            submitButton.textContent = "Save Changes";
        }

    } else {

        if (submitButton) {
            submitButton.textContent = "Upload Photo";
        }
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
}

// ==========================================
// MODAL CLOSE
// ==========================================

function hideModal() {

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    photoForm?.reset();

    selectedImage = null;
    editingPhotoId = null;

    if (imagePreview) {
        imagePreview.style.display = "none";
    }

    if (previewImage) {
        previewImage.src = "";
    }
}

// ==========================================
// MODAL BUTTONS
// ==========================================

uploadButton?.addEventListener("click", () => {
    openModal();
});

closeModalButton?.addEventListener("click", hideModal);

cancelModalButton?.addEventListener("click", hideModal);

// ==========================================
// SIDEBAR MENU
// ==========================================

const sidebarLinks = document.querySelectorAll(
    ".sidebar-nav .nav-item"
);

sidebarLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        const href = this.getAttribute("href");

        // UPLOAD PHOTO

        if (href === "#upload") {

            event.preventDefault();

            openModal();

            return;
        }

        // ALL PHOTOS

        if (href === "#photos") {

            event.preventDefault();

            if (searchInput) {
                searchInput.value = "";
            }

            if (categoryFilter) {
                categoryFilter.value = "All";
            }

            renderPhotos();
            updateStatistics();

            if (photosSection) {

                photosSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            } else {

                console.error("Photos section was not found.");
            }
        }

        // ACTIVE MENU ITEM

        if (href === "#photos" || href === "#") {

            sidebarLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");
        }

    });

});

// ==========================================
// LOG OUT
// ==========================================

logoutButton?.addEventListener("click", event => {

    event.preventDefault();

    const confirmation = confirm(
        "ნამდვილად გსურთ Admin Dashboard-იდან გასვლა?"
    );

    if (confirmation) {
        window.location.href = "../index.html";
    }

});

// ==========================================
// IMAGE UPLOAD PREVIEW
// ==========================================

uploadArea?.addEventListener("click", () => {
    photoFile?.click();
});

photoFile?.addEventListener("change", function() {

    const file = this.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("გთხოვთ აირჩიოთ სურათის ფაილი.");

        this.value = "";

        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        selectedImage = event.target.result;

        if (previewImage) {
            previewImage.src = selectedImage;
        }

        if (imagePreview) {
            imagePreview.style.display = "block";
        }
    };

    reader.onerror = function() {
        alert("ფოტოს წაკითხვა ვერ მოხერხდა.");
    };

    reader.readAsDataURL(file);
});

// ==========================================
// FORM SUBMIT - API UPLOAD / UPDATE
// ==========================================

photoForm?.addEventListener("submit", async function(event) {

    event.preventDefault();

    const title = photoTitle?.value.trim() || "";
    const description = photoDescription?.value.trim() || "";
    const category = photoCategory?.value || "";

    const imageFile = photoFile?.files?.[0];

    if (!title || !category) {

        alert("გთხოვთ შეავსოთ სათაური და აირჩიოთ კატეგორია.");

        return;
    }

    if (editingPhotoId === null && !imageFile) {

        alert("გთხოვთ ატვირთოთ ფოტო.");

        return;
    }

    const formData = new FormData();

    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);

    if (imageFile) {
        formData.append("image", imageFile);
    }

    const submitButton = photoForm.querySelector(
        'button[type="submit"]'
    );

    try {

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Saving...";
        }

        let response;

        // EDIT EXISTING PHOTO

        if (editingPhotoId !== null) {

            response = await fetch(
                `${API_URL}/${editingPhotoId}/upload`,
                {
                    method: "PUT",
                    body: formData
                }
            );

        }

        // UPLOAD NEW PHOTO

        else {

            response = await fetch(
                `${API_URL}/upload`,
                {
                    method: "POST",
                    body: formData
                }
            );

        }

        if (!response.ok) {

            const errorMessage = await response.text();

            throw new Error(errorMessage);
        }

        alert(
            editingPhotoId !== null
                ? "ფოტო წარმატებით განახლდა!"
                : "ფოტო წარმატებით აიტვირთა!"
        );

        hideModal();

        await loadPhotos();

    } catch (error) {

        console.error("Upload error:", error);

        alert("შეცდომა: " + error.message);

    } finally {

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.textContent =
                editingPhotoId !== null
                    ? "Save Changes"
                    : "Upload Photo";
        }
    }

});

// ==========================================
// RENDER PHOTOS
// ==========================================

function renderPhotos() {

    if (!adminPhotoList) return;

    const searchText =
        searchInput?.value.toLowerCase().trim() || "";

    const selectedCategory =
        categoryFilter?.value || "All";

    const filteredPhotos = photos.filter(photo => {

        const title = (photo.title || "").toLowerCase();

        const description =
            (photo.description || "").toLowerCase();

        const category = photo.category || "";

        const matchesSearch =
            title.includes(searchText) ||
            description.includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            selectedCategory === "all" ||
            category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    adminPhotoList.innerHTML = "";

    if (filteredPhotos.length === 0) {

        if (emptyState) {
            emptyState.style.display = "block";
        }

        return;

    } else {

        if (emptyState) {
            emptyState.style.display = "none";
        }
    }

    filteredPhotos.forEach(photo => {

        const row = document.createElement("tr");

        // IMAGE

        const imageCell = document.createElement("td");

        const image = document.createElement("img");

        image.src = photo.image;
        image.alt = photo.title || "Gallery photo";
        image.className = "table-image";

        imageCell.appendChild(image);

        // TITLE

        const titleCell = document.createElement("td");

        titleCell.textContent = photo.title || "Untitled";

        // CATEGORY

        const categoryCell = document.createElement("td");

        categoryCell.textContent =
            photo.category || "Uncategorized";

        // DATE

        const dateCell = document.createElement("td");

        if (photo.date) {

            const date = new Date(photo.date);

            dateCell.textContent = isNaN(date.getTime())
                ? "Unknown"
                : date.toLocaleDateString();

        } else {

            dateCell.textContent = "Unknown";
        }

        // ACTIONS

        const actionsCell = document.createElement("td");

        actionsCell.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";
        editButton.dataset.id = photo.id;
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = photo.id;
        deleteButton.textContent = "Delete";

        actionsCell.append(editButton, deleteButton);

        row.append(
            imageCell,
            titleCell,
            categoryCell,
            dateCell,
            actionsCell
        );

        adminPhotoList.appendChild(row);

    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// ==========================================
// EDIT / DELETE EVENTS
// ==========================================

adminPhotoList?.addEventListener("click", async function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const photoId = button.dataset.id;
    const action = button.dataset.action;

    const photo = photos.find(
        item => String(item.id) === String(photoId)
    );

    if (!photo) return;

    // EDIT

    if (action === "edit") {

        openModal(photo);

    }

    // DELETE

    if (action === "delete") {

        const confirmation = confirm(
            `ნამდვილად გსურთ "${photo.title}" ფოტოს წაშლა?`
        );

        if (!confirmation) return;

        try {

            const response = await fetch(
                `${API_URL}/${photoId}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete photo.");
            }

            alert("ფოტო წარმატებით წაიშალა!");

            await loadPhotos();

        } catch (error) {

            console.error("Delete error:", error);

            alert("ფოტოს წაშლა ვერ მოხერხდა: " + error.message);

        }
    }

});

// ==========================================
// SEARCH
// ==========================================

searchInput?.addEventListener("input", () => {
    renderPhotos();
});

// ==========================================
// CATEGORY FILTER
// ==========================================

categoryFilter?.addEventListener("change", () => {
    renderPhotos();
});

// ==========================================
// STATISTICS
// ==========================================

function updateStatistics() {

    if (totalPhotos) {
        totalPhotos.textContent = photos.length;
    }

    if (adminPhotoCount) {
        adminPhotoCount.textContent = `${photos.length} Photos`;
    }

    const categories = new Set(
        photos
            .map(photo => photo.category)
            .filter(Boolean)
    );

    if (totalCategories) {
        totalCategories.textContent = categories.size;
    }

    const sevenDaysAgo =
        Date.now() - 7 * 24 * 60 * 60 * 1000;

    const recentPhotos = photos.filter(photo => {

        if (!photo.date) return false;

        const photoDate =
            new Date(photo.date).getTime();

        return !isNaN(photoDate) &&
            photoDate >= sevenDaysAgo;
    });

    if (recentUploads) {
        recentUploads.textContent = recentPhotos.length;
    }
}

// ==========================================
// SIDEBAR TOGGLE
// ==========================================

sidebarToggle?.addEventListener("click", () => {

    sidebar?.classList.toggle("active");

});

// ==========================================
// INITIALIZATION
// ==========================================

loadPhotos();

if (window.lucide) {
    window.lucide.createIcons();
}
