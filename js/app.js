let slider = document.getElementById("rating-slider");
let display = document.getElementById("rating-value");
let saveButton = document.getElementById("save-button");
let dayTypeButtons = document.querySelectorAll(".day-type-card button");
let highlightButtons = document.querySelectorAll(".highlight-card button")
let weatherButtons = document.querySelectorAll(".weather-card button");
let saveMessage = document.getElementById("save-message");
let calendarGrid = document.getElementById("calendar-grid");
let monthName = document.getElementById("month-name");
let currentMonth = 0;
let currentYear = 2027;
let prevMonthButton = document.getElementById("prev-month");
let nextMonthButton = document.getElementById("next-month");
let entryDate = document.getElementById("entry-date");
let entryHighlight = document.getElementById("entry-highlight");
let entryWeather = document.getElementById("entry-weather");
let entryDayTypes = document.getElementById("entry-day-types");
let entryRating = document.getElementById("entry-rating");
let selectedDate = "";

let date = new Date();
let today = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
let entries = JSON.parse(localStorage.getItem("daybookEntries")) || {};


function getRatingColor(rating) {
    let first_half_green = 69 + (rating * 2.84)
    let first_half_blue = 69 + (rating * 0.16)
    let second_half_red = 255 - ((rating - 50) * 3.42)
    let second_half_green = 211 + ((rating - 50) * 0.06)
    let second_half_blue = 77 + ((rating - 50) * 1.66)
    if (rating <= 50) {
        return `rgb(255, ${first_half_green}, ${first_half_blue})`
    }else{
        return `rgb(${second_half_red}, ${second_half_green}, ${second_half_blue})`

    }
}

dayTypeButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        button.classList.toggle("selected");
    });
});
highlightButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        if(button.classList.contains("selected")) {
            highlightButtons.forEach(function(button) {
                button.classList.remove("selected");
            });
        }else{
            highlightButtons.forEach(function(button) {
                button.classList.remove("selected");
            });
            button.classList.toggle("selected")
        }
    });
});
weatherButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        if(button.classList.contains("selected")) {
            weatherButtons.forEach(function(button) {
                button.classList.remove("selected");
            });
        }else{
            weatherButtons.forEach(function(button) {
                button.classList.remove("selected");
            });
            button.classList.toggle("selected")
        }
    })
})


function updateSlider() {
    let rating = Number(slider.value);
    let color = getRatingColor(rating);
    slider.style.background = `linear-gradient(to right, ${color} ${rating}%, #353545 ${rating}%)`;
    display.textContent = slider.value;
}

updateSlider()
slider.addEventListener("input", updateSlider);

let todaysEntry = entries[today];
if(todaysEntry) {
    dayTypeButtons.forEach(function(button) {
        if(todaysEntry.dayTypes.includes(button.textContent)) {
            button.classList.toggle("selected");
        }
    })
    highlightButtons.forEach(function(button) {
        if(todaysEntry.highlight === button.textContent) {
            button.classList.toggle("selected");
        }
    })
    weatherButtons.forEach(function(button) {
        if(todaysEntry.weather === button.textContent) {
            button.classList.toggle("selected");
        }
    })
    slider.value = todaysEntry.rating;
    updateSlider()
}


saveButton.addEventListener("click", function() {
    let selectedDayTypes = [];
    let selectedHighlight = "";
    let selectedWeather = "";
    let savedRating = Number(slider.value);

    let saveData = selectedDate || today;

    if (!saveData.startsWith("2027-")) {
        saveMessage.textContent = "Daybook is for 2027!";
        saveMessage.style.opacity = "1";
        return;
    }


    dayTypeButtons.forEach(function(button) {
        if(button.classList.contains("selected")) {
            selectedDayTypes.push(button.textContent);
        }
    })
    highlightButtons.forEach(function(button) {
        if(button.classList.contains("selected")) {
            selectedHighlight = button.textContent;
        }
    })
    weatherButtons.forEach(function(button) {
        if(button.classList.contains("selected")) {
            selectedWeather = button.textContent;
        }
    })

    let dayData = {
        dayTypes: selectedDayTypes,
        highlight: selectedHighlight,
        weather: selectedWeather,
        rating: savedRating,
        savedAt: Date.now()
    };
    entries[saveData] = dayData;

    localStorage.setItem("daybookEntries", JSON.stringify(entries));
    checkWrappedUnlock();
    generateCalendar()

    saveMessage.textContent = "Saved! ✓";
    saveMessage.style.opacity = "1";
    setTimeout(function() {
        saveMessage.style.opacity = "0";

    }, 2000);
});
 
function generateCalendar() {
    let currentDay = new Date(currentYear, currentMonth, 1);
    let firstDay = currentDay.getDay();
    let daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    let monthDate = new Date(currentYear, currentMonth, 1);
    calendarGrid.innerHTML = "";
    monthName.textContent = monthDate.toLocaleString("en-US", { month: "long" });

    for(let i = 0; i < firstDay; i++) {
        let emptyDay = document.createElement("div");
        calendarGrid.appendChild(emptyDay);
    }
    for(let day = 1; day <= daysInMonth; day++) {
        let dayElement = document.createElement("div");
        let dateKey = currentYear + "-" + String(currentMonth + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        let dayEntry = entries[dateKey];
        if(dayEntry) {
            dayElement.style.backgroundColor = getRatingColor(dayEntry.rating)
            dayElement.style.color = "#353545";
        }
        dayElement.classList.add("calendar-day");
        dayElement.textContent = day; 
        calendarGrid.appendChild(dayElement);
        dayElement.addEventListener("click", function() {
            selectedDate = dateKey;
            let selectedEntry = entries[dateKey]
            entryDate.textContent = dateKey;
            if(selectedEntry) {
                slider.value = selectedEntry.rating;
                updateSlider();
                dayTypeButtons.forEach(function(button) {
                    button.classList.remove("selected");
                    if(selectedEntry.dayTypes.includes(button.textContent)) {
                        button.classList.add("selected");
                    }
                });
                highlightButtons.forEach(function(button) {
                    button.classList.remove("selected");

                    if(selectedEntry.highlight === button.textContent) {
                        button.classList.add("selected")
                    }
                });
                weatherButtons.forEach(function(button) {
                    button.classList.remove("selected");
                    if(selectedEntry.weather === button.textContent) {
                        button.classList.add("selected");
                    }
                });
                entryRating.textContent = "Rating: " + selectedEntry.rating;
                entryHighlight.textContent = "Highlight: " + (selectedEntry.highlight || "None");
                entryWeather.textContent = "Weather: " + (selectedEntry.weather || "None");
                entryDayTypes.textContent = "Day types: " + (selectedEntry.dayTypes.join(" , ") || "None");
            }else{
                slider.value = 50;
                updateSlider();
                dayTypeButtons.forEach(function(button) {
                    button.classList.remove("selected");
                });
                highlightButtons.forEach(function(button) {
                    button.classList.remove("selected");
                });
                weatherButtons.forEach(function(button) {
                    button.classList.remove("selected");
                });
                entryRating.textContent = "No entry for this date."
                entryDayTypes.textContent = "";
                entryHighlight.textContent = "";
                entryWeather.textContent =  "";
            }
        });
    }
}

generateCalendar()

prevMonthButton.addEventListener("click", function() {
    if (currentMonth > 0) {
        currentMonth--;
        generateCalendar();
    }
});
nextMonthButton.addEventListener("click", function() {
    if (currentMonth < 11) {
        currentMonth++;
        generateCalendar();
    }
});

//WRAPPED STATISTICS
let totaldays = document.getElementById("total-days");
let entriesTotal = Object.keys(entries).length;
totaldays.textContent = entriesTotal + " TOTAL DAYS RATED";
//Total Days statistic ^^


let averageDisplay = document.getElementById("average-rating");
let totalRating = 0;
Object.values(entries).forEach(function(entry) {
    totalRating = totalRating + entry.rating;
});
let averageRating = entriesTotal > 0
    ? totalRating / entriesTotal 
    : 0;
averageDisplay.textContent = "AVERAGE RATING: " + averageRating.toFixed(1);
//Average day's rating statistic^^


let highestDay = null;
let lowestDay = null;
let bestDayDisplay = document.getElementById("best-day");
let worstDayDisplay = document.getElementById("worst-day");
Object.entries(entries).forEach(function(item) {
    if (highestDay === null || item[1].rating > highestDay.rating) {
        highestDay = {
            date: item[0],
            rating: item[1].rating
        };
    }
    if (lowestDay === null || item[1].rating < lowestDay.rating) {
        lowestDay = {
            date: item[0],
            rating: item[1].rating
        }
    }
});
if (highestDay !== null) {
    bestDayDisplay.textContent = "YOUR BEST DAY WAS: " + highestDay.date + ", WITH A RATING OF " + highestDay.rating;
    worstDayDisplay.textContent = "YOUR WORST DAY WAS: " + lowestDay.date + ", WITH A RATING OF " + lowestDay.rating;
}else{
    bestDayDisplay.textContent = "NO DAYS RATED YET";
    worstDayDisplay.textContent = "";
}
//Best & Worst days statistics ^^


let ratingDistribution = {
    "0-20": 0,
    "21-40": 0,
    "41-60": 0,
    "61-80": 0,
    "81-100": 0
};
Object.values(entries).forEach(function(entry) {
    if (entry.rating <= 20) {
        ratingDistribution["0-20"]++;
    }else if (entry.rating <= 40) {
        ratingDistribution["21-40"]++;
    }else if(entry.rating <= 60) {
        ratingDistribution["41-60"]++;
    }else if (entry.rating <= 80) {
        ratingDistribution["61-80"]++;
    }else{
        ratingDistribution["81-100"]++;
    }
});
document.getElementById("range-0-20").textContent =
    "0-20: " + ratingDistribution["0-20"] + " days";

document.getElementById("range-21-40").textContent =
    "21-40: " + ratingDistribution["21-40"] + " days";

document.getElementById("range-41-60").textContent =
    "41-60: " + ratingDistribution["41-60"] + " days";

document.getElementById("range-61-80").textContent =
    "61-80: " + ratingDistribution["61-80"] + " days";

document.getElementById("range-81-100").textContent =
    "81-100: " + ratingDistribution["81-100"] + " days";
//Rating distribution statistics ^^


let dayTypeCounts = {};
let commonDayTypeDisplay = document.getElementById("most-common-day-type");
Object.values(entries).forEach(function(entry) {
    entry.dayTypes.forEach(function(dayType) {
        if (dayTypeCounts[dayType] === undefined) {
            dayTypeCounts[dayType] = 0;
        }
        dayTypeCounts[dayType]++;
    });
});
let mostCommonDayType = null;
Object.entries(dayTypeCounts).forEach(function(item) {
    if (mostCommonDayType === null || item[1] > mostCommonDayType.count) {
        mostCommonDayType = {
            name: item[0],
            count: item[1]
        };
    }
});
if (mostCommonDayType !== null) {
    commonDayTypeDisplay.textContent = "WHAT YOU SPENT MOST YOUR DAYS DOING: " + mostCommonDayType.name + " (" + mostCommonDayType.count + " times)";
}else{
    commonDayTypeDisplay.textContent = "NO DAY TYPES ENTERED";
}
//Most common day type statistic ^^


let commonHighlightDisplay = document.getElementById("most-common-highlight");
let highlightCounts = {};
Object.values(entries).forEach(function(entry) {
    if (entry.highlight !== "") {
        if (highlightCounts[entry.highlight] === undefined) {
            highlightCounts[entry.highlight] = 0;
        }
        highlightCounts[entry.highlight]++;
    }
});
let mostCommonHighlight = null;
Object.entries(highlightCounts).forEach(function(item) {
    if (mostCommonHighlight === null || item[1] > mostCommonHighlight.count) {
        mostCommonHighlight = {
            name: item[0],
            count: item[1]
        };
    }
});
if (mostCommonHighlight !== null) {
    commonHighlightDisplay.textContent = "HERES WHAT BRIGHTENED YOUR DAYS THE MOST. " + mostCommonHighlight.name + " (" + mostCommonHighlight.count + " times)";
} else {
    commonHighlightDisplay.textContent = "NO HIGHLIGHTS RECORDED";
}
//most common highlights statistcs^^


let monthlyStats = {};
Object.entries(entries).forEach(function(item) {
    let month = item[0].split("-")[1];
    let rating = item[1].rating;

    if (monthlyStats[month] === undefined) {
        monthlyStats[month] = {
            total: 0,
            count: 0
        };
    }

    monthlyStats[month].total += rating;
    monthlyStats[month].count++;
});
let bestMonth = null;
let worstMonth = null;
Object.entries(monthlyStats).forEach(function(item) {
    let average = item[1].total / item[1].count;

    if (bestMonth === null || average > bestMonth.average) {
        bestMonth = {
            month: item[0],
            average: average
        };
    }

    if (worstMonth === null || average < worstMonth.average) {
        worstMonth = {
            month: item[0],
            average: average
        };
    }
});
let monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];
let bestMonthDisplay = document.getElementById("best-month");
let worstMonthDisplay = document.getElementById("worst-month");
if (bestMonth !== null) {
    bestMonthDisplay.textContent =
        "BEST MONTH: " + monthNames[Number(bestMonth.month) - 1] +
        " (" + bestMonth.average.toFixed(1) + ")";
    worstMonthDisplay.textContent =
        "WORST MONTH: " + monthNames[Number(worstMonth.month) - 1] +
        " (" + worstMonth.average.toFixed(1) + ")";
} else {
    bestMonthDisplay.textContent = "NO MONTHS RECORDED";
    worstMonthDisplay.textContent = "NO MONTHS RECORDED";
}
//Best and Worst Month statistics ^^


let weatherStats = {};
Object.values(entries).forEach(function(entry) {
    if (entry.weather !== "") {
        if (weatherStats[entry.weather] === undefined) {
            weatherStats[entry.weather] = {
                total: 0,
                count: 0
            };
        }

        weatherStats[entry.weather].total += entry.rating;
        weatherStats[entry.weather].count++;
    }
});
let bestWeather = null;
let worstWeather = null;
Object.entries(weatherStats).forEach(function(item) {
    let average = item[1].total / item[1].count;

    if (bestWeather === null || average > bestWeather.average) {
        bestWeather = {
            name: item[0],
            average: average
        };
    }

    if (worstWeather === null || average < worstWeather.average) {
        worstWeather = {
            name: item[0],
            average: average
        };
    }
});
let bestWeatherDisplay = document.getElementById("best-weather");
let worstWeatherDisplay = document.getElementById("worst-weather");
if (bestWeather !== null) {
    bestWeatherDisplay.textContent =
        "HIGHEST-RATED WEATHER: " + bestWeather.name +
        " (" + bestWeather.average.toFixed(1) + ")";

    worstWeatherDisplay.textContent =
        "LOWEST-RATED WEATHER: " + worstWeather.name +
        " (" + worstWeather.average.toFixed(1) + ")";
} else {
    bestWeatherDisplay.textContent = "NO WEATHER RECORDED";
    worstWeatherDisplay.textContent = "NO WEATHER RECORDED";
}
//best and worst weather statistics ^^


let totalMinutes = 0;
let entryCount = 0;
Object.values(entries).forEach(function(entry) {
    let date = new Date(entry.savedAt);

    let minutes = date.getHours() * 60 + date.getMinutes();

    totalMinutes += minutes;
    entryCount++;
});
let averageTimeDisplay = document.getElementById("average-time");
if (entryCount > 0) {
    let averageMinutes = Math.round(totalMinutes / entryCount);

    let hours = Math.floor(averageMinutes / 60);
    let minutes = averageMinutes % 60;

    let period = "AM";

    if (hours >= 12) {
        period = "PM";
    }

    if (hours > 12) {
        hours -= 12;
    }

    if (hours === 0) {
        hours = 12;
    }

    averageTimeDisplay.textContent =
        "YOUR AVERAGE RATING TIME: " +
        hours + ":" + String(minutes).padStart(2, "0") + " " + period;
} else {
    averageTimeDisplay.textContent = "NO ENTRIES RECORDED";
}
//average time of rating statistic ^^

//WRAPPED PRESENTATION 
let wrappedSection = document.getElementById("wrapped-section");

function checkWrappedUnlock() {

    let today = new Date();
    let unlockDate = new Date(2027, 11, 31);

    if (today >= unlockDate && entries["2027-12-31"]) {
        wrappedSection.hidden = false;
    }

}
checkWrappedUnlock();
let wrappedSlides = document.querySelectorAll(".wrapped-slide");

let wrappedPrev = document.getElementById("wrapped-prev");
let wrappedNext = document.getElementById("wrapped-next");
let wrappedProgress = document.getElementById("wrapped-progress");

let currentSlide = 0;


function showWrappedSlide() {

    wrappedSlides.forEach(function(slide, index) {

        slide.classList.remove("active");

        if (index === currentSlide) {
            slide.classList.add("active");
        }

    });

    wrappedProgress.textContent = (currentSlide + 1) + " / " + wrappedSlides.length;

    wrappedPrev.disabled = currentSlide === 0;
    wrappedNext.disabled = currentSlide === wrappedSlides.length - 1;

}


wrappedPrev.addEventListener("click", function() {

    if (currentSlide > 0) {
        currentSlide--;
        showWrappedSlide();
    }

});


wrappedNext.addEventListener("click", function() {

    if (currentSlide < wrappedSlides.length - 1) {
        currentSlide++;
        showWrappedSlide();
    }

});


showWrappedSlide();



// Register DayBook service worker

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("DayBook is ready!");
            })
            .catch(function(error) {
                console.log("Service worker registration failed:", error);
            });
    });
}
