import AsyncStorage from "@react-native-async-storage/async-storage";

const SUBJECTS_KEY = "@DOAN2_SUBJECTS";


/*
|--------------------------------------------------------------------------
| LẤY DANH SÁCH MÔN HỌC
|--------------------------------------------------------------------------
*/
export const getSubjects = async () => {
    try {
        const data = await AsyncStorage.getItem(
            SUBJECTS_KEY
        );

        if (!data) {
            return [];
        }

        const subjects = JSON.parse(data);

        if (!Array.isArray(subjects)) {
            return [];
        }

        return subjects;

    } catch (error) {

        console.log(
            "GET SUBJECTS ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| LƯU DANH SÁCH MÔN HỌC
|--------------------------------------------------------------------------
*/
export const saveSubjects = async (subjects) => {
    try {

        await AsyncStorage.setItem(
            SUBJECTS_KEY,
            JSON.stringify(subjects)
        );

        return true;

    } catch (error) {

        console.log(
            "SAVE SUBJECTS ERROR:",
            error
        );

        return false;
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC THEO ID
|--------------------------------------------------------------------------
*/
export const getSubjectById = async (subjectId) => {
    try {

        const subjects = await getSubjects();

        return (
            subjects.find(
                (subject) =>
                    String(subject.id) ===
                    String(subjectId)
            ) || null
        );

    } catch (error) {

        console.log(
            "GET SUBJECT BY ID ERROR:",
            error
        );

        return null;
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC THEO MÃ MÔN
|--------------------------------------------------------------------------
*/
export const getSubjectByCode = async (subjectCode) => {
    try {

        const subjects = await getSubjects();

        const code = String(
            subjectCode || ""
        )
            .trim()
            .toUpperCase();

        return (
            subjects.find(
                (subject) =>
                    String(
                        subject.subjectCode || ""
                    )
                        .trim()
                        .toUpperCase() === code
            ) || null
        );

    } catch (error) {

        console.log(
            "GET SUBJECT BY CODE ERROR:",
            error
        );

        return null;
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC THEO TÊN
|--------------------------------------------------------------------------
*/
export const getSubjectByName = async (subjectName) => {
    try {

        const subjects = await getSubjects();

        const name = String(
            subjectName || ""
        )
            .trim()
            .toLowerCase();

        return (
            subjects.find(
                (subject) =>
                    String(
                        subject.subjectName || ""
                    )
                        .trim()
                        .toLowerCase() === name
            ) || null
        );

    } catch (error) {

        console.log(
            "GET SUBJECT BY NAME ERROR:",
            error
        );

        return null;
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC THEO KHOA
|--------------------------------------------------------------------------
*/
export const getSubjectsByFaculty = async (
    facultyId
) => {
    try {

        const subjects = await getSubjects();

        return subjects.filter(
            (subject) =>
                String(subject.facultyId) ===
                String(facultyId)
        );

    } catch (error) {

        console.log(
            "GET SUBJECTS BY FACULTY ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC THEO KHOA + NGÀNH
|--------------------------------------------------------------------------
*/
export const getSubjectsByFacultyAndMajor = async (
    facultyId,
    majorId
) => {
    try {

        const subjects = await getSubjects();

        return subjects.filter(
            (subject) =>
                String(subject.facultyId) ===
                    String(facultyId) &&
                String(subject.majorId) ===
                    String(majorId)
        );

    } catch (error) {

        console.log(
            "GET SUBJECTS BY FACULTY AND MAJOR ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC ĐANG HOẠT ĐỘNG THEO KHOA
|--------------------------------------------------------------------------
*/
export const getActiveSubjectsByFaculty = async (
    facultyId
) => {
    try {

        const subjects =
            await getSubjectsByFaculty(
                facultyId
            );

        return subjects.filter(
            (subject) =>
                subject.status !== "inactive"
        );

    } catch (error) {

        console.log(
            "GET ACTIVE SUBJECTS BY FACULTY ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| LẤY MÔN HỌC ĐANG HOẠT ĐỘNG THEO KHOA + NGÀNH
|--------------------------------------------------------------------------
*/
export const getActiveSubjectsByFacultyAndMajor =
    async (
        facultyId,
        majorId
    ) => {

        try {

            const subjects =
                await getSubjectsByFacultyAndMajor(
                    facultyId,
                    majorId
                );

            return subjects.filter(
                (subject) =>
                    subject.status !==
                    "inactive"
            );

        } catch (error) {

            console.log(
                "GET ACTIVE SUBJECTS BY FACULTY AND MAJOR ERROR:",
                error
            );

            return [];
        }
    };


/*
|--------------------------------------------------------------------------
| THÊM MÔN HỌC
|--------------------------------------------------------------------------
|
| Dữ liệu:
|
| {
|   id,
|   facultyId,
|   majorId,
|   subjectName,
|   subjectCode,
|   description,
|   status,
|   createdAt
| }
|
|--------------------------------------------------------------------------
*/
export const addSubject = async ({
    facultyId,
    majorId,
    subjectName,
    subjectCode,
    description = ""
}) => {

    try {

        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA KHOA
        |--------------------------------------------------------------------------
        */

        if (!facultyId) {

            return {
                success: false,
                message: "Vui lòng chọn Khoa."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA NGÀNH
        |--------------------------------------------------------------------------
        */

        if (!majorId) {

            return {
                success: false,
                message: "Vui lòng chọn Ngành."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | CHUẨN HÓA TÊN
        |--------------------------------------------------------------------------
        */

        const name = String(
            subjectName || ""
        ).trim();


        /*
        |--------------------------------------------------------------------------
        | CHUẨN HÓA MÃ
        |--------------------------------------------------------------------------
        */

        const code = String(
            subjectCode || ""
        )
            .trim()
            .toUpperCase();


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA TÊN
        |--------------------------------------------------------------------------
        */

        if (!name) {

            return {
                success: false,
                message: "Vui lòng nhập tên môn học."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA MÃ
        |--------------------------------------------------------------------------
        */

        if (!code) {

            return {
                success: false,
                message: "Vui lòng nhập mã môn học."
            };
        }


        const subjects = await getSubjects();


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA TRÙNG MÃ
        |--------------------------------------------------------------------------
        */

        const duplicateCode =
            subjects.some(
                (subject) =>
                    String(
                        subject.subjectCode || ""
                    )
                        .trim()
                        .toUpperCase() === code
            );


        if (duplicateCode) {

            return {
                success: false,
                message: "Mã môn học đã tồn tại."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA TRÙNG TÊN
        |--------------------------------------------------------------------------
        */

        const duplicateName =
            subjects.some(
                (subject) =>
                    String(
                        subject.subjectName || ""
                    )
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );


        if (duplicateName) {

            return {
                success: false,
                message: "Tên môn học đã tồn tại."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | TẠO MÔN HỌC
        |--------------------------------------------------------------------------
        */

        const newSubject = {

            id: Date.now(),

            facultyId: facultyId,

            majorId: majorId,

            subjectName: name,

            subjectCode: code,

            description:
                String(
                    description || ""
                ).trim(),

            status: "active",

            createdAt:
                new Date().toISOString()
        };


        subjects.push(newSubject);


        /*
        |--------------------------------------------------------------------------
        | LƯU
        |--------------------------------------------------------------------------
        */

        const saved =
            await saveSubjects(subjects);


        if (!saved) {

            return {
                success: false,
                message: "Không thể lưu môn học."
            };
        }


        return {

            success: true,

            message:
                "Thêm môn học thành công.",

            data: newSubject
        };


    } catch (error) {

        console.log(
            "ADD SUBJECT ERROR:",
            error
        );

        return {
            success: false,
            message:
                "Có lỗi xảy ra khi thêm môn học."
        };
    }
};


/*
|--------------------------------------------------------------------------
| CẬP NHẬT MÔN HỌC
|--------------------------------------------------------------------------
*/
export const updateSubject = async (
    subjectId,
    {
        facultyId,
        majorId,
        subjectName,
        subjectCode,
        description = "",
        status = "active"
    }
) => {

    try {

        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA KHOA
        |--------------------------------------------------------------------------
        */

        if (!facultyId) {

            return {
                success: false,
                message: "Vui lòng chọn Khoa."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA NGÀNH
        |--------------------------------------------------------------------------
        */

        if (!majorId) {

            return {
                success: false,
                message: "Vui lòng chọn Ngành."
            };
        }


        const name = String(
            subjectName || ""
        ).trim();


        const code = String(
            subjectCode || ""
        )
            .trim()
            .toUpperCase();


        if (!name) {

            return {
                success: false,
                message: "Vui lòng nhập tên môn học."
            };
        }


        if (!code) {

            return {
                success: false,
                message: "Vui lòng nhập mã môn học."
            };
        }


        const subjects =
            await getSubjects();


        const index =
            subjects.findIndex(
                (subject) =>
                    String(subject.id) ===
                    String(subjectId)
            );


        if (index === -1) {

            return {
                success: false,
                message: "Không tìm thấy môn học."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA TRÙNG MÃ
        |--------------------------------------------------------------------------
        */

        const duplicateCode =
            subjects.some(
                (subject) =>
                    String(subject.id) !==
                        String(subjectId) &&
                    String(
                        subject.subjectCode || ""
                    )
                        .trim()
                        .toUpperCase() === code
            );


        if (duplicateCode) {

            return {
                success: false,
                message: "Mã môn học đã tồn tại."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | KIỂM TRA TRÙNG TÊN
        |--------------------------------------------------------------------------
        */

        const duplicateName =
            subjects.some(
                (subject) =>
                    String(subject.id) !==
                        String(subjectId) &&
                    String(
                        subject.subjectName || ""
                    )
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );


        if (duplicateName) {

            return {
                success: false,
                message: "Tên môn học đã tồn tại."
            };
        }


        /*
        |--------------------------------------------------------------------------
        | CẬP NHẬT
        |--------------------------------------------------------------------------
        */

        subjects[index] = {

            ...subjects[index],

            facultyId: facultyId,

            majorId: majorId,

            subjectName: name,

            subjectCode: code,

            description:
                String(
                    description || ""
                ).trim(),

            status: status,

            updatedAt:
                new Date().toISOString()
        };


        const saved =
            await saveSubjects(subjects);


        if (!saved) {

            return {
                success: false,
                message:
                    "Không thể lưu thay đổi."
            };
        }


        return {

            success: true,

            message:
                "Cập nhật môn học thành công.",

            data: subjects[index]
        };


    } catch (error) {

        console.log(
            "UPDATE SUBJECT ERROR:",
            error
        );

        return {
            success: false,
            message:
                "Có lỗi xảy ra khi cập nhật môn học."
        };
    }
};


/*
|--------------------------------------------------------------------------
| XÓA MÔN HỌC
|--------------------------------------------------------------------------
*/
export const deleteSubject = async (
    subjectId
) => {

    try {

        const subjects =
            await getSubjects();


        const newSubjects =
            subjects.filter(
                (subject) =>
                    String(subject.id) !==
                    String(subjectId)
            );


        if (
            newSubjects.length ===
            subjects.length
        ) {

            return {
                success: false,
                message:
                    "Không tìm thấy môn học."
            };
        }


        const saved =
            await saveSubjects(
                newSubjects
            );


        if (!saved) {

            return {
                success: false,
                message:
                    "Không thể xóa môn học."
            };
        }


        return {

            success: true,

            message:
                "Xóa môn học thành công."
        };


    } catch (error) {

        console.log(
            "DELETE SUBJECT ERROR:",
            error
        );

        return {
            success: false,
            message:
                "Có lỗi xảy ra khi xóa môn học."
        };
    }
};


/*
|--------------------------------------------------------------------------
| ĐỔI TRẠNG THÁI MÔN HỌC
|--------------------------------------------------------------------------
*/
export const updateSubjectStatus = async (
    subjectId,
    status
) => {

    try {

        const subjects =
            await getSubjects();


        const index =
            subjects.findIndex(
                (subject) =>
                    String(subject.id) ===
                    String(subjectId)
            );


        if (index === -1) {

            return {
                success: false,
                message:
                    "Không tìm thấy môn học."
            };
        }


        subjects[index] = {

            ...subjects[index],

            status: status,

            updatedAt:
                new Date().toISOString()
        };


        const saved =
            await saveSubjects(
                subjects
            );


        if (!saved) {

            return {
                success: false,
                message:
                    "Không thể cập nhật trạng thái."
            };
        }


        return {

            success: true,

            message:
                "Cập nhật trạng thái thành công.",

            data: subjects[index]
        };


    } catch (error) {

        console.log(
            "UPDATE SUBJECT STATUS ERROR:",
            error
        );

        return {
            success: false,
            message:
                "Có lỗi xảy ra."
        };
    }
};


/*
|--------------------------------------------------------------------------
| TÌM KIẾM MÔN HỌC
|--------------------------------------------------------------------------
*/
export const searchSubject = async (
    keyword
) => {

    try {

        const subjects =
            await getSubjects();


        const search =
            String(keyword || "")
                .trim()
                .toLowerCase();


        if (!search) {
            return subjects;
        }


        return subjects.filter(
            (subject) => {

                const name =
                    String(
                        subject.subjectName || ""
                    ).toLowerCase();


                const code =
                    String(
                        subject.subjectCode || ""
                    ).toLowerCase();


                const description =
                    String(
                        subject.description || ""
                    ).toLowerCase();


                return (
                    name.includes(search) ||
                    code.includes(search) ||
                    description.includes(search)
                );
            }
        );


    } catch (error) {

        console.log(
            "SEARCH SUBJECT ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| TÌM KIẾM MÔN HỌC THEO KHOA + NGÀNH
|--------------------------------------------------------------------------
*/
export const searchSubjectsByFacultyAndMajor =
    async (
        facultyId,
        majorId,
        keyword = ""
    ) => {

        try {

            const subjects =
                await getSubjectsByFacultyAndMajor(
                    facultyId,
                    majorId
                );


            const search =
                String(keyword || "")
                    .trim()
                    .toLowerCase();


            if (!search) {
                return subjects;
            }


            return subjects.filter(
                (subject) => {

                    const name =
                        String(
                            subject.subjectName || ""
                        ).toLowerCase();


                    const code =
                        String(
                            subject.subjectCode || ""
                        ).toLowerCase();


                    return (
                        name.includes(search) ||
                        code.includes(search)
                    );
                }
            );


        } catch (error) {

            console.log(
                "SEARCH SUBJECTS BY FACULTY AND MAJOR ERROR:",
                error
            );

            return [];
        }
    };


/*
|--------------------------------------------------------------------------
| KIỂM TRA MÃ MÔN ĐÃ TỒN TẠI
|--------------------------------------------------------------------------
*/
export const isSubjectCodeExist = async (
    subjectCode,
    excludeId = null
) => {

    try {

        const subjects =
            await getSubjects();


        const code =
            String(subjectCode || "")
                .trim()
                .toUpperCase();


        return subjects.some(
            (subject) =>
                String(
                    subject.subjectCode || ""
                )
                    .trim()
                    .toUpperCase() === code &&

                (
                    excludeId === null ||
                    String(subject.id) !==
                        String(excludeId)
                )
        );


    } catch (error) {

        console.log(
            "CHECK SUBJECT CODE ERROR:",
            error
        );

        return false;
    }
};


/*
|--------------------------------------------------------------------------
| KIỂM TRA TÊN MÔN ĐÃ TỒN TẠI
|--------------------------------------------------------------------------
*/
export const isSubjectNameExist = async (
    subjectName,
    excludeId = null
) => {

    try {

        const subjects =
            await getSubjects();


        const name =
            String(subjectName || "")
                .trim()
                .toLowerCase();


        return subjects.some(
            (subject) =>
                String(
                    subject.subjectName || ""
                )
                    .trim()
                    .toLowerCase() === name &&

                (
                    excludeId === null ||
                    String(subject.id) !==
                        String(excludeId)
                )
        );


    } catch (error) {

        console.log(
            "CHECK SUBJECT NAME ERROR:",
            error
        );

        return false;
    }
};


/*
|--------------------------------------------------------------------------
| ĐẾM MÔN HỌC
|--------------------------------------------------------------------------
*/
export const countSubjects = async () => {

    try {

        const subjects =
            await getSubjects();

        return subjects.length;

    } catch (error) {

        console.log(
            "COUNT SUBJECTS ERROR:",
            error
        );

        return 0;
    }
};


/*
|--------------------------------------------------------------------------
| ĐẾM MÔN HỌC THEO KHOA
|--------------------------------------------------------------------------
*/
export const countSubjectsByFaculty = async (
    facultyId
) => {

    try {

        const subjects =
            await getSubjectsByFaculty(
                facultyId
            );

        return subjects.length;

    } catch (error) {

        console.log(
            "COUNT SUBJECTS BY FACULTY ERROR:",
            error
        );

        return 0;
    }
};


/*
|--------------------------------------------------------------------------
| ĐẾM MÔN HỌC THEO KHOA + NGÀNH
|--------------------------------------------------------------------------
*/
export const countSubjectsByFacultyAndMajor =
    async (
        facultyId,
        majorId
    ) => {

        try {

            const subjects =
                await getSubjectsByFacultyAndMajor(
                    facultyId,
                    majorId
                );

            return subjects.length;

        } catch (error) {

            console.log(
                "COUNT SUBJECTS BY FACULTY AND MAJOR ERROR:",
                error
            );

            return 0;
        }
    };


/*
|--------------------------------------------------------------------------
| DROPDOWN MÔN HỌC THEO KHOA
|--------------------------------------------------------------------------
*/
export const getSubjectOptions = async (
    facultyId
) => {

    try {

        const subjects =
            await getActiveSubjectsByFaculty(
                facultyId
            );


        return subjects.map(
            (subject) => ({

                id: subject.id,

                label:
                    `${subject.subjectCode} - ${subject.subjectName}`,

                value: subject.id,

                subjectName:
                    subject.subjectName,

                subjectCode:
                    subject.subjectCode,

                facultyId:
                    subject.facultyId,

                majorId:
                    subject.majorId
            })
        );


    } catch (error) {

        console.log(
            "GET SUBJECT OPTIONS ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| DROPDOWN MÔN HỌC THEO KHOA + NGÀNH
|--------------------------------------------------------------------------
*/
export const getSubjectOptionsByFacultyAndMajor =
    async (
        facultyId,
        majorId
    ) => {

        try {

            const subjects =
                await getActiveSubjectsByFacultyAndMajor(
                    facultyId,
                    majorId
                );


            return subjects.map(
                (subject) => ({

                    id: subject.id,

                    label:
                        `${subject.subjectCode} - ${subject.subjectName}`,

                    value: subject.id,

                    subjectName:
                        subject.subjectName,

                    subjectCode:
                        subject.subjectCode,

                    facultyId:
                        subject.facultyId,

                    majorId:
                        subject.majorId
                })
            );


        } catch (error) {

            console.log(
                "GET SUBJECT OPTIONS BY FACULTY AND MAJOR ERROR:",
                error
            );

            return [];
        }
    };


/*
|--------------------------------------------------------------------------
| SẮP XẾP MÔN HỌC THEO TÊN
|--------------------------------------------------------------------------
*/
export const sortSubjectsByName = async () => {

    try {

        const subjects =
            await getSubjects();


        return [...subjects].sort(
            (a, b) =>
                String(
                    a.subjectName || ""
                ).localeCompare(
                    String(
                        b.subjectName || ""
                    ),
                    "vi"
                )
        );


    } catch (error) {

        console.log(
            "SORT SUBJECTS ERROR:",
            error
        );

        return [];
    }
};


/*
|--------------------------------------------------------------------------
| XÓA TOÀN BỘ MÔN HỌC
|--------------------------------------------------------------------------
*/
export const clearSubjects = async () => {

    try {

        await AsyncStorage.removeItem(
            SUBJECTS_KEY
        );

        return true;

    } catch (error) {

        console.log(
            "CLEAR SUBJECTS ERROR:",
            error
        );

        return false;
    }
};


/*
|--------------------------------------------------------------------------
| EXPORT KEY
|--------------------------------------------------------------------------
*/
export {
    SUBJECTS_KEY
};