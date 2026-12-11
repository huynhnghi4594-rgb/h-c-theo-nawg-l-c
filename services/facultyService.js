import AsyncStorage from "@react-native-async-storage/async-storage";

const FACULTIES_KEY = "@DOAN2_FACULTIES";

// ============================================================
// DỮ LIỆU MẶC ĐỊNH
// ============================================================

const DEFAULT_FACULTIES = [
    {
        id: "CNTT",
        name: "Công nghệ thông tin",
        majors: [
            {
                id: "CNPM",
                name: "Công nghệ phần mềm",
            },
            {
                id: "HTTT",
                name: "Hệ thống thông tin",
            },
            {
                id: "KHMT",
                name: "Khoa học máy tính",
            },
            {
                id: "ATTT",
                name: "An toàn thông tin",
            },
        ],
    },

    {
        id: "KT",
        name: "Kinh tế",
        majors: [
            {
                id: "QTKD",
                name: "Quản trị kinh doanh",
            },
            {
                id: "KT",
                name: "Kế toán",
            },
            {
                id: "TCNH",
                name: "Tài chính - Ngân hàng",
            },
            {
                id: "MKT",
                name: "Marketing",
            },
        ],
    },

    {
        id: "NN",
        name: "Ngoại ngữ",
        majors: [
            {
                id: "NNA",
                name: "Ngôn ngữ Anh",
            },
            {
                id: "NNT",
                name: "Ngôn ngữ Trung",
            },
            {
                id: "NNN",
                name: "Ngôn ngữ Nhật",
            },
            {
                id: "NNH",
                name: "Ngôn ngữ Hàn",
            },
        ],
    },

    {
        id: "DĐT",
        name: "Điện - Điện tử",
        majors: [
            {
                id: "KTĐ",
                name: "Kỹ thuật điện",
            },
            {
                id: "ĐTVT",
                name: "Điện tử - Viễn thông",
            },
            {
                id: "TDH",
                name: "Tự động hóa",
            },
        ],
    },

    {
        id: "CK",
        name: "Cơ khí",
        majors: [
            {
                id: "CK",
                name: "Kỹ thuật cơ khí",
            },
            {
                id: "CDT",
                name: "Cơ điện tử",
            },
            {
                id: "OTO",
                name: "Kỹ thuật ô tô",
            },
        ],
    },

    {
        id: "XD",
        name: "Xây dựng",
        majors: [
            {
                id: "XD",
                name: "Kỹ thuật xây dựng",
            },
            {
                id: "KT",
                name: "Kiến trúc",
            },
            {
                id: "QLXD",
                name: "Quản lý xây dựng",
            },
        ],
    },
];


// ============================================================
// LƯU DỮ LIỆU
// ============================================================

export const saveFaculties = async (faculties) => {

    try {

        await AsyncStorage.setItem(
            FACULTIES_KEY,
            JSON.stringify(faculties)
        );

        return true;

    } catch (error) {

        console.log(
            "SAVE FACULTIES ERROR:",
            error
        );

        return false;
    }
};


// ============================================================
// LẤY DANH SÁCH KHOA
// ============================================================

export const getFaculties = async () => {

    try {

        const data =
            await AsyncStorage.getItem(
                FACULTIES_KEY
            );

        // Chưa có dữ liệu
        if (!data) {

            await saveFaculties(
                DEFAULT_FACULTIES
            );

            return DEFAULT_FACULTIES;
        }


        const parsed =
            JSON.parse(data);


        if (!Array.isArray(parsed)) {

            await saveFaculties(
                DEFAULT_FACULTIES
            );

            return DEFAULT_FACULTIES;
        }


        // Đảm bảo khoa nào cũng có majors
        const normalized =
            parsed.map(faculty => ({
                ...faculty,
                majors: Array.isArray(
                    faculty.majors
                )
                    ? faculty.majors
                    : [],
            }));


        return normalized;

    } catch (error) {

        console.log(
            "GET FACULTIES ERROR:",
            error
        );

        return DEFAULT_FACULTIES;
    }
};


// ============================================================
// LẤY KHOA THEO ID
// ============================================================

export const getFacultyById = async (
    facultyId
) => {

    const faculties =
        await getFaculties();

    return faculties.find(
        faculty =>
            String(faculty.id) ===
            String(facultyId)
    ) || null;
};


// ============================================================
// LẤY NGÀNH THEO KHOA
// ============================================================

export const getMajorsByFaculty = async (
    facultyId
) => {

    const faculty =
        await getFacultyById(
            facultyId
        );

    if (!faculty) {
        return [];
    }

    return Array.isArray(
        faculty.majors
    )
        ? faculty.majors
        : [];
};


// ============================================================
// LẤY NGÀNH THEO ID
// ============================================================

export const getMajorById = async (
    facultyId,
    majorId
) => {

    const majors =
        await getMajorsByFaculty(
            facultyId
        );

    return majors.find(
        major =>
            String(major.id) ===
            String(majorId)
    ) || null;
};


// ============================================================
// KIỂM TRA TRÙNG TÊN KHOA
// ============================================================

export const isFacultyNameExist = async (
    name,
    excludeId = null
) => {

    const faculties =
        await getFaculties();

    const keyword =
        String(name || "")
            .trim()
            .toLowerCase();

    return faculties.some(
        faculty =>
            String(faculty.name || "")
                .trim()
                .toLowerCase() === keyword
            &&
            String(faculty.id) !==
                String(excludeId)
    );
};


// ============================================================
// THÊM KHOA
// ============================================================

export const addFaculty = async (
    facultyName
) => {

    const name =
        String(facultyName || "")
            .trim();

    if (!name) {
        return null;
    }

    const exists =
        await isFacultyNameExist(name);

    if (exists) {
        return null;
    }

    const faculties =
        await getFaculties();

    const id =
        `FAC_${Date.now()}`;

    const newFaculty = {
        id,
        name,
        majors: [],
        createdAt:
            new Date().toISOString(),
        updatedAt:
            new Date().toISOString(),
    };

    faculties.push(newFaculty);

    await saveFaculties(
        faculties
    );

    return newFaculty;
};


// ============================================================
// SỬA KHOA
// ============================================================

export const updateFaculty = async (
    facultyId,
    facultyName
) => {

    const name =
        String(facultyName || "")
            .trim();

    if (!name) {
        return null;
    }

    const exists =
        await isFacultyNameExist(
            name,
            facultyId
        );

    if (exists) {
        return null;
    }

    const faculties =
        await getFaculties();

    const index =
        faculties.findIndex(
            faculty =>
                String(faculty.id) ===
                String(facultyId)
        );

    if (index === -1) {
        return null;
    }

    faculties[index] = {
        ...faculties[index],
        name,
        updatedAt:
            new Date().toISOString(),
    };

    await saveFaculties(
        faculties
    );

    return faculties[index];
};


// ============================================================
// XÓA KHOA
// ============================================================

export const deleteFaculty = async (
    facultyId
) => {

    const faculties =
        await getFaculties();

    const newData =
        faculties.filter(
            faculty =>
                String(faculty.id) !==
                String(facultyId)
        );

    await saveFaculties(
        newData
    );

    return true;
};


// ============================================================
// THÊM NGÀNH
// ============================================================

export const addMajor = async (
    facultyId,
    majorName
) => {

    const name =
        String(majorName || "")
            .trim();

    if (!name) {
        return null;
    }

    const faculties =
        await getFaculties();

    const facultyIndex =
        faculties.findIndex(
            faculty =>
                String(faculty.id) ===
                String(facultyId)
        );

    if (facultyIndex === -1) {
        return null;
    }

    if (
        !Array.isArray(
            faculties[facultyIndex].majors
        )
    ) {
        faculties[facultyIndex].majors = [];
    }


    const duplicate =
        faculties[
            facultyIndex
        ].majors.some(
            major =>
                String(major.name)
                    .trim()
                    .toLowerCase() ===
                name.toLowerCase()
        );

    if (duplicate) {
        return null;
    }


    const major = {
        id:
            `MAJOR_${Date.now()}`,
        name,
    };


    faculties[
        facultyIndex
    ].majors.push(
        major
    );


    await saveFaculties(
        faculties
    );

    return major;
};


// ============================================================
// SỬA NGÀNH
// ============================================================

export const updateMajor = async (
    facultyId,
    majorId,
    majorName
) => {

    const name =
        String(majorName || "")
            .trim();

    if (!name) {
        return null;
    }

    const faculties =
        await getFaculties();

    const faculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(facultyId)
        );

    if (!faculty) {
        return null;
    }

    if (
        !Array.isArray(
            faculty.majors
        )
    ) {
        faculty.majors = [];
    }


    const duplicate =
        faculty.majors.some(
            major =>
                String(major.name)
                    .trim()
                    .toLowerCase() ===
                name.toLowerCase()
                &&
                String(major.id) !==
                String(majorId)
        );

    if (duplicate) {
        return null;
    }


    const major =
        faculty.majors.find(
            item =>
                String(item.id) ===
                String(majorId)
        );

    if (!major) {
        return null;
    }


    major.name = name;


    await saveFaculties(
        faculties
    );

    return major;
};


// ============================================================
// XÓA NGÀNH
// ============================================================

export const deleteMajor = async (
    facultyId,
    majorId
) => {

    const faculties =
        await getFaculties();

    const faculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(facultyId)
        );

    if (!faculty) {
        return false;
    }

    faculty.majors =
        Array.isArray(
            faculty.majors
        )
            ? faculty.majors.filter(
                major =>
                    String(major.id) !==
                    String(majorId)
            )
            : [];


    await saveFaculties(
        faculties
    );

    return true;
};


// ============================================================
// LẤY OPTIONS KHOA
// ============================================================

export const getFacultyOptions = async () => {

    const faculties =
        await getFaculties();

    return faculties.map(
        faculty => ({
            label: faculty.name,
            value: faculty.id,
        })
    );
};


// ============================================================
// LẤY OPTIONS NGÀNH
// ============================================================

export const getMajorOptions = async (
    facultyId
) => {

    const majors =
        await getMajorsByFaculty(
            facultyId
        );

    return majors.map(
        major => ({
            label: major.name,
            value: major.id,
        })
    );
};


// ============================================================
// ĐẾM KHOA
// ============================================================

export const countFaculties = async () => {

    const faculties =
        await getFaculties();

    return faculties.length;
};


// ============================================================
// ĐẾM NGÀNH
// ============================================================

export const countMajors = async () => {

    const faculties =
        await getFaculties();

    return faculties.reduce(
        (total, faculty) =>
            total +
            (
                Array.isArray(
                    faculty.majors
                )
                    ? faculty.majors.length
                    : 0
            ),
        0
    );
};


// ============================================================
// RESET DỮ LIỆU MẶC ĐỊNH
// ============================================================

export const resetFaculties = async () => {

    await saveFaculties(
        DEFAULT_FACULTIES
    );

    return true;
};


// ============================================================
// XÓA TOÀN BỘ
// ============================================================

export const clearFaculties = async () => {

    await AsyncStorage.removeItem(
        FACULTIES_KEY
    );

    return true;
};


// ============================================================

export {
    DEFAULT_FACULTIES,
    FACULTIES_KEY,
};