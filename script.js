const createUserForm = document.querySelector("[data-create-user-form]");
const usersContainer = document.querySelector("[data-users-container]");
const dialogWindow = document.querySelector("[data-edit-form-dialog]");

const MOCK_API_URL = "https://691d0f73d58e64bf0d34dffe.mockapi.io/users";

let users = [];

createUserForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(createUserForm);
  const formUserData = Object.fromEntries(formData);

  console.log(formUserData);

  const newData = {
    name: formUserData.userName,
    city: formUserData.userCity,
    email: formUserData.userEmail,
    avatar: formUserData.userImageUrl,
  };

  createNewUserAsync(newData);
});

usersContainer.addEventListener("click", (e) => {
  if (e.target.hasAttribute("data-user-remove-btn")) {
    const isConfirm = confirm("Are you shure?");
    isConfirm && removeUserAsync(e.target.dataset.userId);
    return;
  }
  if (e.target.hasAttribute("data-user-edit-btn")) {
    populateDialog(e.target.dataset.userId);

    dialogWindow.showModal();
  }
});

const editUserAsync = async (newData) => {
  try {
    const response = await fetch(`${MOCK_API_URL}/${newData.id}`, {
      method: "PUT",
      body: JSON.stringify(newData),
      headers: {
        "Content-type": "application/json",
      },
    });

    if (response.status === 404) {
      throw new Error(`${userId} клиентская ошибка`);
    }
    const editedUser = await response.json();

    users = users.map((user) => {
      if (user.id === editedUser.id) {
        return editedUser;
      }
      return user;
    });

    dialogWindow.close();
    renderUsers();

    alert("User is edited!");
  } catch (error) {
    console.error("Error (editUser): ", error.message);
  }
};

const removeUserAsync = async (userId) => {
  try {
    const response = await fetch(`${MOCK_API_URL}/${userId}`, {
      method: "DELETE",
    });

    if (response.status === 404) {
      throw new Error(`${userId} не найден`);
    }
    const removedUser = await response.json();

    users = users.filter((user) => user.id !== removedUser.id);
    renderUsers();

    createUserForm.reset();
    alert("User is removed!");
  } catch (error) {
    console.error("Error (removeUser): ", error.message);
  }
};

const createNewUserAsync = async (newData) => {
  try {
    const response = await fetch(MOCK_API_URL, {
      method: "POST",
      body: JSON.stringify(newData),
      headers: {
        "Content-type": "application/json",
      },
    });
    const newUser = await response.json();

    users.unshift(newUser);
    renderUsers();

    createUserForm.reset();
    alert("New user is created!");
  } catch (error) {
    console.error("Error (createNewUser): ", error.message);
  }
};

const getUsersAsync = async () => {
  try {
    const response = await fetch(MOCK_API_URL);
    users = await response.json();

    renderUsers();
  } catch (error) {
    console.error("Error (getUsers): ", error.message);
  }
};

const renderUsers = () => {
  usersContainer.innerHTML = "";

  users.forEach((user) => {
    usersContainer.insertAdjacentHTML(
      "beforeend",
      `
        <div class="user-card">
            <h3>${user.name}</h3>
            <p>${user.city}</p>
            <span>Email: ${user.email}</span>
            <img src="${user.avatar}" alt="avatar"/>
            <button class="user-edit-btn" data-user-id="${user.id}" data-user-edit-btn>🛠️</button>
            <button class="user-remove-btn" data-user-id="${user.id}" data-user-remove-btn>❌</button>
        </div>
        `
    );
  });
};

const populateDialog = (userId) => {
  dialogWindow.innerHTML = "";

  const editForm = document.createElement("form");
  const closeBtn = document.createElement("button");

  closeBtn.classList.add("close-btn");
  closeBtn.textContent = "❌";
  closeBtn.addEventListener("click", () => dialogWindow.close());

  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(editForm);
    const formUserData = Object.fromEntries(formData);

    const newData = {
      id: formUserData.userId,
      name: formUserData.userName,
      city: formUserData.userCity,
      email: formUserData.userEmail,
      avatar: formUserData.userImageUrl,
    };

    editUserAsync(newData);
  });

  editForm.classList.add("form");
  editForm.innerHTML = `
  <input type="text" name="userId" value="${userId}" hidden/>
  <div class="control-field">
              <label for="nameId" class="form-label">Name</label>
              <input
                type="text"
                class="form-control"
                id="nameId"
                name="userName"
                required
                minlength="2"
                maxlength="23"
              />
            </div>

            <div class="control-field">
              <label for="cityId" class="form-label">City</label>
              <input
                type="text"
                class="form-control"
                id="cityId"
                name="userCity"
                required
                minlength="2"
                maxlength="20"
              />
            </div>

            <div class="control-field">
              <label for="emailId" class="form-label">Email</label>
              <input
                type="email"
                class="form-control form-control--email"
                id="emailId"
                name="userEmail"
                required
              />
            </div>

            <div class="control-field">
              <label for="imagesUrlId" class="form-label">Images</label>
              <select
                name="userImageUrl"
                id="imagesUrlId"
                class="form-control form-control--images"
                required
              >
                <option value="">Image URL</option>
                <hr />
                <option
                  value="https://i.pinimg.com/originals/6b/5c/54/6b5c5461d8b36614322d4b4e7d4cc971.jpg"
                >
                  Cat 1
                </option>
                <option
                  value="https://avatars.mds.yandex.net/i?id=88c1bc5c684c9a8e76a771015283e4e7_l-5240374-images-thumbs&n=13"
                >
                  Cat 2
                </option>
                <option
                  value="https://cdnstatic.rg.ru/crop1000x667/uploads/images/2024/11/01/istock-1431487447_066.jpg"
                >
                  Dog 1
                </option>
                <option
                  value="https://i.okcdn.ru/i?r=CICTQJv1RQZIqEhgaodSTBIBMCxAxpEaBUnF3H6zft6KSoOSj_2nO8gHZyqoXF1acS5efn4gqt7eu3EEc8w8AyvrPBh9uXVG9K7LUywCZgbIAGjOZiwhzwQq8GPJYfs48q2iQh_Ai33YIbeOd_mdUHzXSA1N0uWw5o_By5Tf8z_Ay0FKtnaiI_H4yMGTKNR6jaoeXtsAAAAp"
                >
                  Dog 2
                </option>
                <option
                  value="https://img.freepik.com/free-photo/view-colorful-3d-fish-swimming-underwater_23-2150721068.jpg?semt=ais_hybrid&w=740"
                >
                  Fish 1
                </option>
                <option
                  value="https://img.freepik.com/free-photo/cute-fish-near-coral-reef_23-2150699429.jpg"
                >
                  Fish 2
                </option>
              </select>
            </div>

            <button type="submit" class="btn create-btn">Edit User</button>
  `;

  dialogWindow.append(editForm, closeBtn);
};

getUsersAsync();
