# 글자 인식 파일

사진 OCR의 글자 인식에 쓰는 파일입니다. 모두 휴대폰·PC 안에서 돌고 사진은 밖으로 나가지 않습니다.

- `worker.js` — 글자 자리 찾기, 읽기, 번호 고르기
- `det.onnx`, `rec.onnx`, `chars.txt` — PaddleOCR PP-OCRv6 small 모델과 글자표 (Apache License 2.0, https://github.com/PaddlePaddle/PaddleOCR). 숫자를 절반 크기(float16)로 저장하고, rec는 가장 그럴듯한 글자만 내보내도록 고침
- `ort.js`, `ort.wasm` — ONNX Runtime Web 1.31.1 (MIT License, https://github.com/microsoft/onnxruntime)

모델이나 `ort.wasm`을 바꾸면 `worker.js`의 `STORE`, `FILES`와 `sw.js`의 `OCR` 이름을 함께 바꿔야 합니다.
