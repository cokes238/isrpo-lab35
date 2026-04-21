const memesGrid = document.getElementById("memesGrid");
const loadingText = document.getElementById("loadingText");
const errorMessage = document.getElementById("errorMessage");
const inputTitle = document.getElementById("inputTitle");
const inputCategory = document.getElementById("inputCategory");
const inputRating = document.getElementById("inputRating");
const btnAdd = document.getElementById("btnAdd");

// Функция создания HTML-карточки мема
function createCardHTML(meme) {
    const date = new Date(meme.addedAt).toLocaleDateString("ru-RU");
    const stars = "⭐".repeat(meme.rating);
    return `
        <div class="meme-card">
            <p class="meme-title">${meme.title}</p>
            <span class="meme-category">${meme.category}</span>
            <p class="meme-rating">${stars}</p>
            <p class="meme-date">Добавлено: ${date}</p>
            <button class="delete-btn" data-id="${meme.id}">🗑️ Удалить</button>
        </div>
    `;
}

// Функция отрисовки мемов
function renderMemes(memes) {
    loadingText.style.display = "none";
    
    // Обновляем счётчик мемов (НОВЫЙ КОД)
    const memesCount = document.getElementById("memesCount");
    memesCount.textContent = `Всего мемов: ${memes.length}`;
    
    if (memes.length === 0) {
        memesGrid.innerHTML = '<p class="empty-text">Мемов пока нет. Добавьте первый!</p>';
        return;
    }
    
    memesGrid.innerHTML = memes.map((meme) => createCardHTML(meme)).join("");
    
    // Навешиваем обработчики на кнопки удаления
    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", () => handleDelete(btn.dataset.id));
    });
}

// Загрузка мемов с сервера
async function loadMemes() {
    try {
        const memes = await getAllMemes();
        renderMemes(memes);
    } catch (error) {
        loadingText.style.display = "none";
        memesGrid.innerHTML = `<p class="empty-text">Ошибка: ${error.message}</p>`;
    }
}

// Обработчик добавления мема
async function handleAdd() {
    const title = inputTitle.value.trim();
    const category = inputCategory.value;
    const rating = parseInt(inputRating.value);

    errorMessage.textContent = "";

    if (!title) {
        errorMessage.textContent = "Введите название мема";
        inputTitle.focus();
        return;
    }

    btnAdd.disabled = true;
    btnAdd.textContent = "Добавляем...";

    try {
        await addMeme(title, category, rating);
        inputTitle.value = "";
        await loadMemes();
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        btnAdd.disabled = false;
        btnAdd.textContent = "Добавить";
    }
}

// Обработчик удаления мема
async function handleDelete(id) {
    if (!confirm("Удалить этот мем?")) return;
    try {
        await deleteMeme(id);
        await loadMemes();
    } catch (error) {
        alert("Ошибка при удалении: " + error.message);
    }
}

// Инициализация обработчиков событий
btnAdd.addEventListener("click", handleAdd);

inputTitle.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        handleAdd();
    }
});

// Запуск загрузки при старте
loadMemes();