// 모델이 저장된 폴더 경로 (model.json과 metadata.json이 이 폴더 안에 있어야 함)
const URL = "mymodel/";

let model, labelContainer, maxPredictions;

// ✅ 모델 초기화 함수
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
    labelContainer = document.getElementById("label-container");
    // 초기화 시 안내 문구를 표시합니다.
    labelContainer.innerHTML = "'파일 선택'을 눌러 이미지를 업로드하세요!";
}

// ✅ 이미지 업로드 처리 함수
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const imgElement = document.getElementById("uploadedImage");
    const reader = new FileReader();
    reader.onload = function (e) {
        imgElement.src = e.target.result;
        imgElement.onload = function () {
            predict(imgElement);
        };
    };
    reader.readAsDataURL(file);
}

// ✅ 이미지 예측 및 결과 표시 함수
async function predict(imageElement) {
    const prediction = await model.predict(imageElement);
    const sortedPredictions = prediction.slice().sort((a, b) => b.probability - a.probability);
    // 예측을 표시할 때 기존 안내 문구를 지웁니다.
    labelContainer.innerHTML = "";
    sortedPredictions.forEach((pred, index) => {
        const percent = pred.probability * 100;
        const item = document.createElement("div");
        item.classList.add("prediction-item");
        if (index === 0) {
            item.classList.add("highlight");
        }
        const textRow = document.createElement("div");
        textRow.classList.add("prediction-text");
        const labelSpan = document.createElement("span");
        labelSpan.textContent = pred.className;
        const valueSpan = document.createElement("span");
        valueSpan.textContent = percent.toFixed(1) + "%";
        textRow.appendChild(labelSpan);
        textRow.appendChild(valueSpan);
        const gauge = document.createElement("div");
        gauge.classList.add("gauge");
        const gaugeFill = document.createElement("div");
        gaugeFill.classList.add("gauge-fill");
        gaugeFill.style.width = Math.min(percent, 100) + "%";
        gauge.appendChild(gaugeFill);
        item.appendChild(textRow);
        item.appendChild(gauge);
        labelContainer.appendChild(item);
    });
}

// ✅ 초기화 및 이벤트 등록
init();
document.getElementById("imageInput").addEventListener("change", handleImageUpload);