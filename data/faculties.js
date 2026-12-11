// data/faculties.js

export const faculties = [
    {
        id: "CNTT",
        name: "Công nghệ thông tin",
        majors: [
            {
                id: "CNPM",
                name: "Công nghệ phần mềm"
            },
            {
                id: "HTTT",
                name: "Hệ thống thông tin"
            },
            {
                id: "KHMT",
                name: "Khoa học máy tính"
            }
        ]
    },

    {
        id: "KT",
        name: "Kinh tế",
        majors: [
            {
                id: "QTKD",
                name: "Quản trị kinh doanh"
            },
            {
                id: "KT",
                name: "Kế toán"
            }
        ]
    }
];

// Lấy toàn bộ khoa
export const getFaculties = () => {
    return faculties;
};

// Lấy danh sách ngành theo khoa
export const getMajorsByFaculty = (facultyId) => {
    const faculty = faculties.find(
        (item) => item.id === facultyId
    );

    return faculty ? faculty.majors : [];
};

// Tìm khoa theo ID
export const getFacultyById = (facultyId) => {
    return faculties.find(
        (item) => item.id === facultyId
    );
};

// Tìm ngành
export const getMajorById = (facultyId, majorId) => {
    const faculty = getFacultyById(facultyId);

    if (!faculty) {
        return null;
    }

    return faculty.majors.find(
        (major) => major.id === majorId
    );
};