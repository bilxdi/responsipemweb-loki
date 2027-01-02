document.addEventListener("DOMContentLoaded", function () {
    const API_URL = 'api_admin.php';
    let alertTimeout;

    function showValidation(message, type = 'error') {
        const alertDiv = document.getElementById('validationAlert');
        clearTimeout(alertTimeout);
        alertDiv.textContent = message;
        alertDiv.className = 'validation-alert ' + type;
        alertDiv.style.display = 'block';

        requestAnimationFrame(() => { alertDiv.classList.add('show'); });

        alertTimeout = setTimeout(() => {
            alertDiv.classList.remove('show');

            setTimeout(() => {
                alertDiv.style.display = 'none';
            }, 300);
        }, 3000);
    }

    window.openModal = (id) => { 
        document.getElementById(id).style.display = 'flex';
        document.getElementById(id).scrollTop = 0;
        const scrollable = document.getElementById(id).querySelector('.form-container, .delete-container, .detailcard, .card, [data-scroll]');
        if (scrollable) {
            scrollable.scrollTop = 0;
        }
    };
    window.closeModal = (id) => { document.getElementById(id).style.display = 'none'; };

    const modalTitle = document.getElementById('modalTitle');
    const btnSave = document.getElementById('btnSaveForm');

    const inpId = document.getElementById('editCharId');
    const inpName = document.getElementById('inpName');
    const inpLong = document.getElementById('inpLongDesc');
    const inpImageFile = document.getElementById('inpImageFile');

    function renderGrid() {
        fetch(`${API_URL}?action=read`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Gagal mengambil data karakter.');
                }
                return response.json();
            })
            .then(chars => {
                const grid = document.getElementById('adminGrid');
                grid.innerHTML = '';
                chars.forEach(char => {
                    const imgPath = `../assets/char/${char.image_file || 'default.png'}`;
                    const card = document.createElement('div');
                    card.className = 'card';

                    const img = document.createElement('img');
                    img.src = imgPath;
                    img.className = 'card-img';
                    img.style.objectPosition = 'top center';

                    img.onerror = function () {
                        this.src = '../assets/char/default.png';
                    };

                    const body = document.createElement('div');
                    body.className = 'card-body';

                    const name = document.createElement('h3');
                    name.textContent = char.nama_karakter;

                    const desc = document.createElement('p');
                    desc.className = 'desc-short';
                    desc.textContent =
                        char.deskripsi_karakter.substring(0, 100) + '...';

                    const readBtn = document.createElement('div');
                    readBtn.className = 'btn-read';
                    readBtn.textContent = 'Baca Selengkapnya';
                    readBtn.addEventListener('click', () => {
                        openDetail(char.id_karakter);
                    });

                    const actions = document.createElement('div');
                    actions.className = 'admin-card-actions';

                    const editBtn = document.createElement('div');
                    editBtn.className = 'btn-admin-action btn-edit';
                    editBtn.textContent = 'Edit';
                    editBtn.addEventListener('click', () => {
                        openEdit(char.id_karakter);
                    });

                    const deleteBtn = document.createElement('div');
                    deleteBtn.className = 'btn-admin-action btn-delete';
                    deleteBtn.textContent = 'Hapus';
                    deleteBtn.addEventListener('click', () => {
                        openDelete(char.id_karakter);
                    });

                    actions.append(editBtn, deleteBtn);

                    body.append(name, desc, readBtn, actions);

                    card.append(img, body);

                    grid.appendChild(card);
                });
            })
            .catch(error => {
                showValidation(error.message, 'error');
            });
    }

    document.getElementById('btnShowAddModal')
        .addEventListener('click', () => {
            modalTitle.textContent = 'Tambah Karakter';
            btnSave.textContent = 'Tambah';

            inpId.value = '';
            inpName.value = '';
            inpLong.value = '';
            inpImageFile.value = '';

            openModal('modalForm');
        });

    window.openEdit = (id) => {
        fetch(`${API_URL}?action=read_single&id=${id}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Gagal mengambil data karakter.');
                }
                return response.json();
            })
            .then(char => {
                if (!char) {
                    showValidation('Karakter tidak ditemukan!', 'error');
                    return;
                }

                modalTitle.textContent = 'Edit Karakter';
                btnSave.textContent = 'Edit';

                inpId.value = char.id_karakter;
                inpName.value = char.nama_karakter;
                inpLong.value = char.deskripsi_karakter;
                inpImageFile.value = char.image_file;

                openModal('modalForm');
            })
            .catch(error => {
                showValidation(error.message, 'error');
            });
    };

    btnSave.addEventListener('click', () => {
        const nama = inpName.value.trim();
        const deskripsi = inpLong.value.trim();
        const image = inpImageFile.value.trim();

        if (!nama) {
            showValidation('Nama karakter tidak boleh kosong!', 'warning');
            inpName.focus();
            return;
        }

        if (!deskripsi) {
            showValidation('Deskripsi karakter tidak boleh kosong!', 'warning');
            inpLong.focus();
            return;
        }

        if (!image) {
            showValidation('Nama file gambar tidak boleh kosong!', 'warning');
            inpImageFile.focus();
            return;
        }

        const formData = new FormData();
        const action = inpId.value ? 'update' : 'create';
        formData.append('action', action);
        formData.append('id', inpId.value);
        formData.append('nama_karakter', nama);
        formData.append('deskripsi_karakter', deskripsi);
        formData.append('image_file', image);

        btnSave.style.pointerEvents = 'none';

        fetch(API_URL, {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Terjadi kesalahan pada server.');
            }
            return response.json();
        })
        .then(result => {
            if (result.success) {
                closeModal('modalForm');
                showValidation(result.message, 'success');
                renderGrid();
            } else {
                showValidation(result.message, 'error');
            }
        })
        .catch(error => {
            showValidation(error.message, 'error');
        })
        .finally(() => {
            btnSave.style.pointerEvents = 'auto';
        });

    });

    window.openDelete = (id) => {
        document.getElementById('deleteId').value = id;
        openModal('modalDelete');
    };

    document.getElementById('btnConfirmDelete')
        .addEventListener('click', () => {
            const id = document.getElementById('deleteId').value;

            if (!id) {
                showValidation('ID karakter tidak valid!', 'error');
                return;
            }

            const formData = new FormData();

            formData.append('action', 'delete');
            formData.append('id', id);

            const btnDelete = document.getElementById('btnConfirmDelete');

            btnDelete.style.pointerEvents = 'none';

            fetch(API_URL, {
                method: 'POST',
                body: formData
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Terjadi kesalahan pada server.');
                }
                return response.json();
            })
            .then(result => {
                if (result.success) {
                    closeModal('modalDelete');
                    showValidation(result.message, 'success');
                    renderGrid();
                } else {
                    showValidation(result.message, 'error');
                }
            })
            .catch(error => {
                showValidation(error.message, 'error');
            })
            .finally(() => {
                btnDelete.style.pointerEvents = 'auto';
            });
        });

    window.openDetail = (id) => {
        fetch(`${API_URL}?action=read_single&id=${id}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Gagal mengambil detail karakter.');
                }
                return response.json();
            })
            .then(char => {
                if (!char) {
                    showValidation('Karakter tidak ditemukan!', 'error');
                    return;
                }
                document.getElementById('detailImg').src = `../assets/char/${char.image_file || 'default.png'}`;
                document.getElementById('detailImg').onerror = function () { this.src = '../assets/char/default.png'; };
                document.getElementById('detailName').textContent = char.nama_karakter;
                document.getElementById('detailDesc').textContent = char.deskripsi_karakter;
                document.getElementById('detailAbilities').innerHTML = '';
                openModal('modalDetail');
            })
            .catch(error => {
                showValidation(error.message, 'error');
            });
    };

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('popup-overlay')) {
            e.target.style.display = 'none';
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.popup-overlay').forEach((overlay) => {
                overlay.style.display = 'none';
            });
        }
    });

    renderGrid();
});
