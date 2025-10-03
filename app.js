let elements = {
  container: document.querySelector(".container"),
  location: document.querySelector(".wtlocation"),
  date: document.querySelector(".wtdate"),
  temp: document.querySelector(".wttemp"),
  condtionimg: document.querySelector(".wtcond_img"),
  condition: document.querySelector(".wtcondition"),
  refreshbtn: document.querySelector(".refreshbtn"),
  searchinput: document.querySelector(".wtsearchinput"),
  searchbtn: document.querySelector(".wtsearchbtn"),
  tracklocbtn: document.querySelector(".wttrackloc"),
};

//event listeners
elements.searchbtn.addEventListener("click", () => {
  let city = elements.searchinput.value;
  GetWeatherData(city);
  // elements.searchinput.value = "";
});

elements.searchinput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    let city = elements.searchinput.value;
    GetWeatherData(city);
    // elements.searchinput.value = "";
  }
});

elements.refreshbtn.addEventListener("click", () => {
  if (elements.searchinput.value !== "") {
    let city = elements.searchinput.value;
    GetWeatherData(city);
    // elements.searchinput.value = "";
  } else {
    getCityName().then((city) => {
      userCity = city;
      GetWeatherData(userCity); // Fetch data after getting the city name
    });
  }
});

elements.tracklocbtn.addEventListener("click", () => {
  getCityName().then((city) => {
    userCity = city;
    GetWeatherData(userCity); // Fetch data after getting the city name
  });
});

// Function to get city name from coordinates
async function getCityName() {
  try {
    // Get user's coordinates
    const position = await new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 5000,
      });
    });

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    // Reverse geocoding to get city name
    const response = await fetch(
      `https://corsproxy.io/?url=https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
    );

    const data = await response.json();

    // Extract city name
    let cityName = data.address.city;

    return cityName;
  } catch (error) {
    console.error("Error getting city:", error.message);
    return "Unknown";
  }
}

// Get city name and store in variable
var userCity = getCityName().then((city) => {
  userCity = city;
  GetWeatherData(userCity); // Fetch data after getting the city name
});

async function GetWeatherData(city) {
  try {
    const response = await fetch(
      `https://corsproxy.io/?url=http://api.weatherapi.com/v1/current.json?key=09c6fc7c9aa64a9489c70546250110&q=${city}`
    );
    const result = await response.json();
    const data = JSON.parse(JSON.stringify(result));
    // console.log(data.location.name);
    // console.log(data.current.last_updated);
    // console.log(data.current.temp_c);
    let minutes = new Date().getMinutes();

    if (minutes < 10) {
      minutes = "0" + new Date().getMinutes();
    } else {
      minutes = new Date().getMinutes();
    }
    elements.location.textContent = data.location.name;
    elements.date.textContent =
      new Date().getFullYear() +
      " - " +
      (new Date().getMonth() + 1) +
      " - " +
      new Date().getDate() +
      " " +
      new Date().getHours() +
      ":" +
      minutes;
    elements.temp.textContent = Math.round(data.current.temp_c) + "°C";
    // data.current.cloud = 0;
    if (data.current.cloud <= 25) {
      elements.condtionimg.classList.add("spin");
      elements.condition.textContent = "Clear Sky";
      elements.condtionimg.src = "img/cloud0.png";
    } else if (data.current.cloud > 25 && data.current.cloud <= 50) {
      elements.condtionimg.classList.remove("spin");
      elements.condition.textContent = "Partly Cloudy";
      elements.condtionimg.src = "img/cloud25.png";
    } else if (data.current.cloud > 50 && data.current.cloud <= 75) {
      elements.condtionimg.classList.remove("spin");
      elements.condition.textContent = "Cloudy";
      elements.condtionimg.src = "img/cloud50.png";
    } else if (data.current.cloud > 75 && data.current.cloud < 100) {
      elements.condtionimg.classList.remove("spin");
      elements.condition.textContent = "mostly Cloudy";
      elements.condtionimg.src = "img/cloud75.png";
    } else if (data.current.cloud == 100) {
      elements.condtionimg.classList.remove("spin");
      elements.condition.textContent = "Overcast";
      elements.condtionimg.src = "img/cloud100.png";
    }
  } catch (error) {
    console.error("Error:", error);
    city = "Unknown"; // Fallback city name
  }
}
