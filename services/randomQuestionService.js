/**
 * ==========================================================
 * randomQuestionService.js
 * ----------------------------------------------------------
 * Chức năng:
 * - Sinh đề ngẫu nhiên
 * - Lấy theo môn học
 * - Xáo trộn đáp án
 * - Sinh đề theo độ khó
 * - Sinh đề theo tỷ lệ Easy - Medium - Hard
 * - Sinh đề nhiều môn
 * ==========================================================
 */

import {
    getQuestionBySubject
} from "./questionService";


// ==========================================================
// XÁO TRỘN MẢNG
// ==========================================================

const shuffleArray = (array = []) => {

    const result = [...array];

    for (
        let i = result.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );

        [
            result[i],
            result[j]
        ] = [
            result[j],
            result[i]
        ];

    }

    return result;

};


// ==========================================================
// SINH ID CHO CÂU HỎI MỚI
// ==========================================================

const generateQuestionCopy = (question) => {

    return {

        ...question,

        answers: Array.isArray(question.answers)
            ? [...question.answers]
            : []

    };

};


// ==========================================================
// XÁO TRỘN ĐÁP ÁN
//
// Hỗ trợ:
//
// correctAnswer = 0
// correctAnswer = 1
// correctAnswer = 2
//
// HOẶC:
//
// correctAnswer = "Java"
// ==========================================================

export const shuffleAnswers = (
    question
) => {

    if (
        !question ||
        !Array.isArray(question.answers) ||
        question.answers.length === 0
    ) {

        return question;

    }


    const answers =
        [...question.answers];


    const originalCorrect =
        question.correctAnswer;


    /**
     * ------------------------------------------------------
     * Trường hợp 1:
     * correctAnswer là INDEX
     * ------------------------------------------------------
     */

    let correctText = null;


    if (
        typeof originalCorrect === "number" &&
        originalCorrect >= 0 &&
        originalCorrect < answers.length
    ) {

        correctText =
            answers[originalCorrect];

    }


    /**
     * ------------------------------------------------------
     * Trường hợp 2:
     * correctAnswer là TEXT
     * ------------------------------------------------------
     */

    else {

        correctText =
            String(
                originalCorrect ?? ""
            );

    }


    /**
     * ------------------------------------------------------
     * Xáo trộn
     * ------------------------------------------------------
     */

    const shuffled =
        shuffleArray(answers);


    /**
     * ------------------------------------------------------
     * Tìm vị trí đáp án đúng mới
     * ------------------------------------------------------
     */

    const newCorrectIndex =
        shuffled.findIndex(

            answer =>
                String(answer) ===
                String(correctText)

        );


    /**
     * ------------------------------------------------------
     * Nếu không tìm được đáp án đúng
     * ------------------------------------------------------
     */

    if (
        newCorrectIndex === -1
    ) {

        console.log(
            "Cảnh báo: Không tìm thấy đáp án đúng.",
            question
        );

        return {

            ...question,

            answers: shuffled

        };

    }


    /**
     * ------------------------------------------------------
     * Trả về câu hỏi mới
     *
     * correctAnswer luôn là INDEX
     * ------------------------------------------------------
     */

    return {

        ...question,

        answers: shuffled,

        correctAnswer:
            newCorrectIndex

    };

};


// ==========================================================
// SINH ĐỀ NGẪU NHIÊN
// ==========================================================

export const generateRandomExam = (
    subjectId,
    numberOfQuestions
) => {

    const bank =
        getQuestionBySubject(
            subjectId
        );


    if (
        !Array.isArray(bank) ||
        bank.length === 0
    ) {

        return [];

    }


    const amount =
        Math.max(
            0,
            Number(
                numberOfQuestions || 0
            )
        );


    /**
     * Nếu số lượng yêu cầu lớn hơn
     * ngân hàng câu hỏi thì lấy toàn bộ.
     */

    return shuffleArray(
        bank
    )
        .slice(
            0,
            amount
        )
        .map(
            question =>
                generateQuestionCopy(
                    question
                )
        );

};


// ==========================================================
// SINH ĐỀ HOÀN CHỈNH
//
// Random câu hỏi
// +
// Random đáp án
// ==========================================================

export const generateExam = (
    subjectId,
    numberOfQuestions
) => {

    const exam =
        generateRandomExam(

            subjectId,

            numberOfQuestions

        );


    return exam.map(

        question =>
            shuffleAnswers(
                question
            )

    );

};


// ==========================================================
// SINH ĐỀ THEO ĐỘ KHÓ
// ==========================================================

export const generateByDifficulty = (
    subjectId,
    difficulty,
    amount
) => {

    const bank =
        getQuestionBySubject(
            subjectId
        );


    const list =
        bank.filter(

            item =>
                String(
                    item.difficulty || ""
                ).toLowerCase() ===
                String(
                    difficulty || ""
                ).toLowerCase()

        );


    const number =
        Math.max(
            0,
            Number(
                amount || 0
            )
        );


    return shuffleArray(
        list
    )
        .slice(
            0,
            number
        )
        .map(
            question =>
                shuffleAnswers(
                    generateQuestionCopy(
                        question
                    )
                )
        );

};


// ==========================================================
// SINH ĐỀ THEO TỶ LỆ
//
// Ví dụ:
//
// Easy = 5
// Medium = 3
// Hard = 2
//
// Tổng = 10 câu
// ==========================================================

export const generateExamByRatio = (
    subjectId,
    easy,
    medium,
    hard
) => {

    const easyQuestions =
        generateByDifficulty(

            subjectId,

            "Easy",

            easy

        );


    const mediumQuestions =
        generateByDifficulty(

            subjectId,

            "Medium",

            medium

        );


    const hardQuestions =
        generateByDifficulty(

            subjectId,

            "Hard",

            hard

        );


    return shuffleArray([

        ...easyQuestions,

        ...mediumQuestions,

        ...hardQuestions

    ]);

};


// ==========================================================
// KIỂM TRA ĐỦ CÂU HỎI
// ==========================================================

export const isEnoughQuestion = (
    subjectId,
    amount
) => {

    const bank =
        getQuestionBySubject(
            subjectId
        );


    return (
        Array.isArray(bank) &&
        bank.length >=
            Number(amount || 0)
    );

};


// ==========================================================
// KIỂM TRA ĐỦ CÂU THEO ĐỘ KHÓ
// ==========================================================

export const isEnoughQuestionByDifficulty = (
    subjectId,
    difficulty,
    amount
) => {

    const bank =
        getQuestionBySubject(
            subjectId
        );


    const count =
        bank.filter(

            item =>
                String(
                    item.difficulty || ""
                ).toLowerCase() ===
                String(
                    difficulty || ""
                ).toLowerCase()

        ).length;


    return (
        count >=
        Number(amount || 0)
    );

};


// ==========================================================
// XÁO TRỘN LẠI ĐỀ
// ==========================================================

export const shuffleExam = (
    exam = []
) => {

    return shuffleArray(
        exam
    );

};


// ==========================================================
// XÁO TRỘN ĐỀ + XÁO TRỘN ĐÁP ÁN
// ==========================================================

export const shuffleFullExam = (
    exam = []
) => {

    return shuffleArray(

        exam.map(

            question =>
                shuffleAnswers(
                    generateQuestionCopy(
                        question
                    )
                )

        )

    );

};


// ==========================================================
// SINH ĐỀ NHIỀU MÔN
// ==========================================================
//
// subjectIds:
// [1, 2, 3]
//
// amountEach:
// 5
//
// => mỗi môn 5 câu
// ==========================================================

export const generateMultiSubjectExam = (
    subjectIds = [],
    amountEach = 1
) => {

    if (
        !Array.isArray(subjectIds)
    ) {

        return [];

    }


    let exam = [];


    subjectIds.forEach(

        subjectId => {

            const questions =
                generateRandomExam(

                    subjectId,

                    amountEach

                );


            exam = [

                ...exam,

                ...questions

            ];

        }

    );


    /**
     * Xáo trộn câu hỏi
     * và đáp án.
     */

    return shuffleArray(

        exam.map(

            question =>
                shuffleAnswers(
                    question
                )

        )

    );

};


// ==========================================================
// SINH ĐỀ HOÀN CHỈNH
// Random câu hỏi
// +
// Random đáp án
// ==========================================================

export const generateFullExam = (
    subjectId,
    amount
) => {

    return generateExam(

        subjectId,

        amount

    );

};


// ==========================================================
// SINH ĐỀ ADAPTIVE
// ==========================================================
//
// Dựa vào mức độ:
//
// Beginner / Basic
//       ↓
// Easy
//
// Intermediate
//       ↓
// Medium
//
// Advanced / Excellent
//       ↓
// Hard
//
// Nếu không đủ câu ở mức đó,
// sẽ lấy thêm câu mức khác.
// ==========================================================

export const generateAdaptiveExam = (
    subjectId,
    amount,
    level
) => {

    const total =
        Math.max(
            0,
            Number(amount || 0)
        );


    if (total === 0) {

        return [];

    }


    let difficulty;


    switch (level) {

        case "Excellent":
        case "Advanced":

            difficulty = "Hard";

            break;


        case "Intermediate":

            difficulty = "Medium";

            break;


        case "Basic":
        case "Beginner":
        default:

            difficulty = "Easy";

            break;

    }


    /**
     * ------------------------------------------------------
     * Lấy câu theo mức độ phù hợp
     * ------------------------------------------------------
     */

    let result =
        generateByDifficulty(

            subjectId,

            difficulty,

            total

        );


    /**
     * ------------------------------------------------------
     * Nếu chưa đủ câu:
     * lấy thêm câu từ ngân hàng.
     * ------------------------------------------------------
     */

    if (
        result.length < total
    ) {

        const usedIds =
            new Set(
                result.map(
                    item => item.id
                )
            );


        const remaining =
            getQuestionBySubject(
                subjectId
            )
                .filter(

                    item =>
                        !usedIds.has(
                            item.id
                        )

                );


        const additional =
            shuffleArray(
                remaining
            )
                .slice(

                    0,

                    total -
                    result.length

                )
                .map(

                    question =>
                        shuffleAnswers(
                            generateQuestionCopy(
                                question
                            )
                        )

                );


        result = [

            ...result,

            ...additional

        ];

    }


    return shuffleArray(
        result
    );

};