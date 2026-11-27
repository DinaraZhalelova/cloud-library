
const API_URL = '/api/books';

let allBooks = [];
let editingId = null;

const booksContainer = document.getElementById('books');
const searchInput = document.getElementById('search');
const genreSelect = document.getElementById('genre');
const bookForm = document.getElementById('bookForm');
const statusBlock = document.getElementById('status');
const formMessage = document.getElementById('formMessage');
const submitBtn = document.getElementById('submitBtn');
const cancelEdit = document.getElementById('cancelEdit');

// Загрузка книг из базы данных
async function loadBooks() {
    statusBlock.textContent = 'Загрузка книг...';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Не удалось получить книги');
        }

        allBooks = await response.json();

        updateGenres();
        renderBooks();

    } catch (error) {
        statusBlock.textContent = 'Ошибка загрузки: ' + error.message;
        booksContainer.innerHTML = '';
        document.getElementById('count').textContent = '0 книг';
    }
}

// Формирование списка жанров
function updateGenres() {
    const selected = genreSelect.value;

    genreSelect.innerHTML = '<option value="">Все жанры</option>';

    const genres = [...new Set(
        allBooks.map(book => book.genre).filter(Boolean)
    )];

    genres.forEach(item => {
        const option = document.createElement('option');
        option.value = item;
        option.textContent = item;
        genreSelect.appendChild(option);
    });

    genreSelect.value = selected;
}

// Отображение книг
function renderBooks() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedGenre = genreSelect.value;

    const filtered = allBooks.filter(book => {
        const title = (book.title || '').toLowerCase();
        const author = (book.author || '').toLowerCase();

        return (
            (title.includes(query) || author.includes(query)) &&
            (!selectedGenre || book.genre === selectedGenre)
        );
    });

    booksContainer.innerHTML = '';

    document.getElementById('count').textContent =
        'Найдено книг: ' + filtered.length;

    statusBlock.textContent = '';

    if (filtered.length === 0) {
        statusBlock.textContent = allBooks.length === 0
            ? 'В библиотеке пока нет книг.'
            : 'По вашему запросу ничего не найдено.';
        return;
    }

    filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const icon = document.createElement('div');
        icon.className = 'book-icon';
        icon.textContent = '📖';

        const title = document.createElement('h3');
        title.textContent = book.title;

        const author = document.createElement('p');
        author.textContent = 'Автор: ' + book.author;

        const year = document.createElement('p');
        year.textContent = 'Год: ' + (book.year || 'Не указан');

        const genre = document.createElement('p');
        genre.textContent = 'Жанр: ' + (book.genre || 'Не указан');

        const editButton = document.createElement('button');
        editButton.className = 'edit-btn';
        editButton.textContent = 'Изменить';
        editButton.addEventListener('click', () => editBook(book));

        card.append(
            icon,
            title,
            author,
            year,
            genre,
            editButton
        );

        booksContainer.appendChild(card);
    });
}

// Добавление или изменение книги
bookForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const yearValue = document.getElementById('year').value;
    const genre = document.getElementById('bookGenre').value.trim();

    // Проверка обязательных полей
    if (!title || !author) {
        formMessage.textContent = 'Заполните название и автора!';
        return;
    }

    const book = {
        title,
        author,
        year: yearValue ? Number(yearValue) : null,
        genre
    };

    const isEditing = editingId !== null;

    const url = isEditing
        ? `${API_URL}/${editingId}`
        : API_URL;

    const method = isEditing ? 'PUT' : 'POST';

    submitBtn.disabled = true;
    submitBtn.textContent = 'Сохранение...';

    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(book)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Ошибка сохранения');
        }

        formMessage.textContent = isEditing
            ? 'Книга успешно изменена!'
            : 'Книга успешно добавлена!';

        bookForm.reset();
        editingId = null;

        submitBtn.textContent = 'Добавить книгу';
        cancelEdit.hidden = true;

        await loadBooks();

    } catch (error) {
        formMessage.textContent = 'Ошибка: ' + error.message;
    } finally {
        submitBtn.disabled = false;

        if (editingId === null) {
            submitBtn.textContent = 'Добавить книгу';
        }
    }
});

// Подготовка формы для редактирования
function editBook(book) {
    editingId = book.id;

    document.getElementById('title').value = book.title || '';
    document.getElementById('author').value = book.author || '';
    document.getElementById('year').value = book.year || '';
    document.getElementById('bookGenre').value = book.genre || '';

    submitBtn.textContent = 'Сохранить изменения';
    cancelEdit.hidden = false;

    formMessage.textContent = 'Редактирование книги №' + book.id;

    document.getElementById('add-book').scrollIntoView({
        behavior: 'smooth'
    });
}

// Отмена редактирования
cancelEdit.addEventListener('click', function() {
    editingId = null;
    bookForm.reset();

    submitBtn.textContent = 'Добавить книгу';
    cancelEdit.hidden = true;

    formMessage.textContent = 'Редактирование отменено.';
});

// Поиск
searchInput.addEventListener('input', renderBooks);

// Фильтрация по жанру
genreSelect.addEventListener('change', renderBooks);

// Обновление списка
document.getElementById('refreshBtn').addEventListener('click', loadBooks);

// Первоначальная загрузка
loadBooks();
