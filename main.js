const STORAGE_KEY = 'BOOKSHELF_APPS';
const RENDER_EVENT = 'render-books';

let books = [];

document.addEventListener('DOMContentLoaded', function() {
    const submitForm = document.getElementById('bookForm');
    const searchForm = document.getElementById('searchBook');
    
    submitForm.addEventListener('submit', function(event) {
        event.preventDefault();
        addBook();
    });
    
    searchForm.addEventListener('submit', function(event) {
        event.preventDefault();
        searchBook();
    });
    
    const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
    isCompleteCheckbox.addEventListener('change', function() {
        const submitButton = document.getElementById('bookFormSubmit');
        const spanText = submitButton.querySelector('span');
        
        if (this.checked) {
            spanText.textContent = 'Selesai dibaca';
        } else {
            spanText.textContent = 'Belum selesai dibaca';
        }
    });
    
    if (isStorageExist()) {
        loadDataFromStorage();
    }
    
    document.addEventListener(RENDER_EVENT, function() {
        renderBooks();
    });
});

function addBook() {
    const title = document.getElementById('bookFormTitle').value;
    const author = document.getElementById('bookFormAuthor').value;
    const year = parseInt(document.getElementById('bookFormYear').value);
    const isComplete = document.getElementById('bookFormIsComplete').checked;
    
    const generatedID = generateId();
    const bookObject = generateBookObject(generatedID, title, author, year, isComplete);
    books.push(bookObject);
    
    document.getElementById('bookForm').reset();
    const submitButton = document.getElementById('bookFormSubmit');
    const spanText = submitButton.querySelector('span');
    spanText.textContent = 'Belum selesai dibaca';
    
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
    return {
        id,
        title,
        author,
        year,
        isComplete
    };
}

function renderBooks() {
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');
    
    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';
    
    for (const bookItem of books) {
        const bookElement = makeBookElement(bookItem);
        if (bookItem.isComplete === false) {
            incompleteBookList.append(bookElement);
        } else {
            completeBookList.append(bookElement);
        }
    }
}

function makeBookElement(bookObject) {
    const bookTitle = document.createElement('h3');
    bookTitle.setAttribute('data-testid', 'bookItemTitle');
    bookTitle.innerText = bookObject.title;
    
    const bookAuthor = document.createElement('p');
    bookAuthor.setAttribute('data-testid', 'bookItemAuthor');
    bookAuthor.innerText = `Penulis: ${bookObject.author}`;
    
    const bookYear = document.createElement('p');
    bookYear.setAttribute('data-testid', 'bookItemYear');
    bookYear.innerText = `Tahun: ${bookObject.year}`;
    
    const buttonContainer = document.createElement('div');
    
    const actionButton = document.createElement('button');
    actionButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    
    if (bookObject.isComplete === false) {
        actionButton.innerText = 'Selesai dibaca';
        actionButton.addEventListener('click', function() {
            addBookToComplete(bookObject.id);
        });
    } else {
        actionButton.innerText = 'Belum selesai dibaca';
        actionButton.addEventListener('click', function() {
            addBookToIncomplete(bookObject.id);
        });
    }
    
    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.innerText = 'Hapus Buku';
    deleteButton.addEventListener('click', function() {
        removeBook(bookObject.id);
    });
    
    const editButton = document.createElement('button');
    editButton.setAttribute('data-testid', 'bookItemEditButton');
    editButton.innerText = 'Edit Buku';
    editButton.addEventListener('click', function() {
        editBook(bookObject.id);
    });
    
    buttonContainer.append(actionButton, deleteButton, editButton);
    
    const bookItem = document.createElement('div');
    bookItem.setAttribute('data-bookid', bookObject.id);
    bookItem.setAttribute('data-testid', 'bookItem');
    bookItem.append(bookTitle, bookAuthor, bookYear, buttonContainer);
    
    return bookItem;
}

function addBookToComplete(bookId) {
    const bookTarget = findBook(bookId);
    
    if (bookTarget == null) return;
    
    bookTarget.isComplete = true;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function addBookToIncomplete(bookId) {
    const bookTarget = findBook(bookId);
    
    if (bookTarget == null) return;
    
    bookTarget.isComplete = false;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function removeBook(bookId) {
    const bookTarget = findBookIndex(bookId);
    
    if (bookTarget === -1) return;
    
    if (confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
        books.splice(bookTarget, 1);
        document.dispatchEvent(new Event(RENDER_EVENT));
        saveData();
    }
}

function editBook(bookId) {
    const bookTarget = findBook(bookId);
    
    if (bookTarget == null) return;
    
    const newTitle = prompt('Masukkan judul baru:', bookTarget.title);
    if (newTitle === null) return;
    
    const newAuthor = prompt('Masukkan penulis baru:', bookTarget.author);
    if (newAuthor === null) return;
    
    const newYear = prompt('Masukkan tahun baru:', bookTarget.year);
    if (newYear === null) return;
    
    const yearNumber = parseInt(newYear);
    if (isNaN(yearNumber)) {
        alert('Tahun harus berupa angka!');
        return;
    }
    
    bookTarget.title = newTitle;
    bookTarget.author = newAuthor;
    bookTarget.year = yearNumber;
    
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}


function findBook(bookId) {
    for (const bookItem of books) {
        if (bookItem.id === bookId) {
            return bookItem;
        }
    }
    return null;
}

function findBookIndex(bookId) {
    for (const index in books) {
        if (books[index].id === bookId) {
            return index;
        }
    }
    return -1;
}

function searchBook() {
    const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
    
    if (searchTitle === '') {
        document.dispatchEvent(new Event(RENDER_EVENT));
        return;
    }
    
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');
    
    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';
    
    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchTitle)
    );
    
    for (const bookItem of filteredBooks) {
        const bookElement = makeBookElement(bookItem);
        if (bookItem.isComplete === false) {
            incompleteBookList.append(bookElement);
        } else {
            completeBookList.append(bookElement);
        }
    }
}

function isStorageExist() {
    if (typeof(Storage) === undefined) {
        alert('Browser kamu tidak mendukung local storage');
        return false;
    }
    return true;
}

function saveData() {
    if (isStorageExist()) {
        const parsed = JSON.stringify(books);
        localStorage.setItem(STORAGE_KEY, parsed);
    }
}

function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);
    
    if (data !== null) {
        books = data;
    }
    
    document.dispatchEvent(new Event(RENDER_EVENT));
}