import AsyncStorage from "@react-native-async-storage/async-storage";

const CLASSES_KEY = "@DOAN2_CLASSES";

/* =========================================================
   HELPER
========================================================= */

const normalizeText = (value) => {
    return String(value || "").trim().toLowerCase();
};

const createId = () => {
    return `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
};

/* =========================================================
   NORMALIZE CLASS
========================================================= */

const normalizeClass = (item = {}) => {
    return {
        id: item.id || createId(),

        classCode: String(item.classCode || "").trim(),
        className: String(item.className || "").trim(),

        facultyId: item.facultyId || "",
        faculty: item.faculty || "",

        majorId: item.majorId || "",
        major: item.major || "",

        teacherId: item.teacherId || "",
        teacherCode: item.teacherCode || "",
        teacherUserId: item.teacherUserId || "",
        teacherName: item.teacherName || "",

        description: item.description || "",

        studentIds: Array.isArray(item.studentIds)
            ? item.studentIds
            : [],

        totalStudent:
            Array.isArray(item.studentIds)
                ? item.studentIds.length
                : Number(item.totalStudent || 0),

        status: item.status || "active",

        createdAt:
            item.createdAt || new Date().toISOString(),

        updatedAt:
            item.updatedAt || new Date().toISOString(),
    };
};

/* =========================================================
   GET ALL CLASSES
========================================================= */

export const getClasses = async () => {
    try {
        const data = await AsyncStorage.getItem(CLASSES_KEY);

        if (!data) {
            return [];
        }

        const parsed = JSON.parse(data);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.map(normalizeClass);
    } catch (error) {
        console.log("GET CLASSES ERROR:", error);
        return [];
    }
};

/* =========================================================
   SAVE ALL CLASSES
========================================================= */

export const saveClasses = async (classes) => {
    try {
        const normalized = Array.isArray(classes)
            ? classes.map(normalizeClass)
            : [];

        await AsyncStorage.setItem(
            CLASSES_KEY,
            JSON.stringify(normalized)
        );

        return true;
    } catch (error) {
        console.log("SAVE CLASSES ERROR:", error);
        return false;
    }
};

/* =========================================================
   GET CLASS BY ID
========================================================= */

export const getClassById = async (id) => {
    const classes = await getClasses();

    return (
        classes.find(
            (item) => String(item.id) === String(id)
        ) || null
    );
};

/* =========================================================
   GET CLASS BY CODE
========================================================= */

export const getClassByCode = async (classCode) => {
    const classes = await getClasses();

    const code = normalizeText(classCode);

    return (
        classes.find(
            (item) =>
                normalizeText(item.classCode) === code
        ) || null
    );
};

/* =========================================================
   CHECK CLASS CODE
========================================================= */

export const isClassCodeExist = async (
    classCode,
    excludeId = null
) => {
    const classes = await getClasses();

    const code = normalizeText(classCode);

    return classes.some((item) => {
        if (
            excludeId &&
            String(item.id) === String(excludeId)
        ) {
            return false;
        }

        return normalizeText(item.classCode) === code;
    });
};

/* =========================================================
   CHECK CLASS NAME
========================================================= */

export const isClassNameExist = async (
    className,
    excludeId = null
) => {
    const classes = await getClasses();

    const name = normalizeText(className);

    return classes.some((item) => {
        if (
            excludeId &&
            String(item.id) === String(excludeId)
        ) {
            return false;
        }

        return normalizeText(item.className) === name;
    });
};

/* =========================================================
   ADD CLASS
========================================================= */

export const addClass = async (classData) => {
    try {
        const classes = await getClasses();

        const classCode = String(
            classData?.classCode || ""
        ).trim();

        const className = String(
            classData?.className || ""
        ).trim();

        if (!classCode) {
            throw new Error("Mã lớp không được để trống");
        }

        if (!className) {
            throw new Error("Tên lớp không được để trống");
        }

        const codeExist = classes.some(
            (item) =>
                normalizeText(item.classCode) ===
                normalizeText(classCode)
        );

        if (codeExist) {
            throw new Error(
                "Mã lớp đã tồn tại"
            );
        }

        const newClass = normalizeClass({
            ...classData,

            id: createId(),

            classCode,
            className,

            studentIds: Array.isArray(
                classData?.studentIds
            )
                ? classData.studentIds
                : [],

            totalStudent: 0,

            status:
                classData?.status || "active",

            createdAt:
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString(),
        });

        classes.push(newClass);

        const saved = await saveClasses(classes);

        if (!saved) {
            throw new Error(
                "Không thể lưu lớp"
            );
        }

        console.log(
            "CREATE CLASS SUCCESS:",
            newClass
        );

        return newClass;
    } catch (error) {
        console.log(
            "ADD CLASS ERROR:",
            error
        );

        throw error;
    }
};

/* =========================================================
   UPDATE CLASS
========================================================= */

export const updateClass = async (
    id,
    updateData
) => {
    try {
        const classes = await getClasses();

        const index = classes.findIndex(
            (item) =>
                String(item.id) ===
                String(id)
        );

        if (index === -1) {
            throw new Error(
                "Không tìm thấy lớp"
            );
        }

        const currentClass = classes[index];

        const updatedClass =
            normalizeClass({
                ...currentClass,
                ...updateData,

                id: currentClass.id,

                createdAt:
                    currentClass.createdAt,

                updatedAt:
                    new Date().toISOString(),
            });

        classes[index] = updatedClass;

        await saveClasses(classes);

        return updatedClass;
    } catch (error) {
        console.log(
            "UPDATE CLASS ERROR:",
            error
        );

        throw error;
    }
};

/* =========================================================
   DELETE CLASS
========================================================= */

export const deleteClass = async (id) => {
    try {
        const classes = await getClasses();

        const newClasses =
            classes.filter(
                (item) =>
                    String(item.id) !==
                    String(id)
            );

        await saveClasses(newClasses);

        return true;
    } catch (error) {
        console.log(
            "DELETE CLASS ERROR:",
            error
        );

        return false;
    }
};

/* =========================================================
   GET CLASSES BY FACULTY
========================================================= */

export const getClassesByFaculty = async (
    facultyId
) => {
    const classes = await getClasses();

    return classes.filter(
        (item) =>
            String(item.facultyId) ===
            String(facultyId)
    );
};

/* =========================================================
   GET CLASSES BY MAJOR
========================================================= */

export const getClassesByMajor = async (
    majorId
) => {
    const classes = await getClasses();

    return classes.filter(
        (item) =>
            String(item.majorId) ===
            String(majorId)
    );
};

/* =========================================================
   GET CLASSES BY TEACHER
========================================================= */

export const getClassesByTeacher = async (
    teacherId
) => {
    const classes = await getClasses();

    const id = normalizeText(teacherId);

    return classes.filter((item) => {
        return (
            normalizeText(item.teacherId) === id ||
            normalizeText(item.teacherCode) === id ||
            normalizeText(item.teacherUserId) === id
        );
    });
};

/* =========================================================
   GET CLASSES BY TEACHER USER
========================================================= */

export const getClassesByTeacherUser = async (
    user
) => {
    const classes = await getClasses();

    const teacherIds = [
        user?.id,
        user?.userId,
        user?.code,
        user?.teacherCode,
        user?.username,
    ]
        .filter(Boolean)
        .map(normalizeText);

    return classes.filter((item) => {
        const classTeacherIds = [
            item?.teacherId,
            item?.teacherCode,
            item?.teacherUserId,
        ]
            .filter(Boolean)
            .map(normalizeText);

        return classTeacherIds.some(
            (id) =>
                teacherIds.includes(id)
        );
    });
};

/* =========================================================
   SEARCH
========================================================= */

export const searchClasses = async (
    keyword
) => {
    const classes = await getClasses();

    const key = normalizeText(keyword);

    if (!key) {
        return classes;
    }

    return classes.filter((item) => {
        return (
            normalizeText(
                item.classCode
            ).includes(key) ||
            normalizeText(
                item.className
            ).includes(key) ||
            normalizeText(
                item.faculty
            ).includes(key) ||
            normalizeText(
                item.major
            ).includes(key)
        );
    });
};

/* =========================================================
   GET AVAILABLE CLASSES
========================================================= */

export const getAvailableClasses = async (
    facultyId,
    majorId
) => {
    const classes = await getClasses();

    return classes.filter((item) => {
        if (
            facultyId &&
            String(item.facultyId) !==
                String(facultyId)
        ) {
            return false;
        }

        if (
            majorId &&
            String(item.majorId) !==
                String(majorId)
        ) {
            return false;
        }

        return item.status !== "inactive";
    });
};

/* =========================================================
   ADD STUDENT TO CLASS
========================================================= */

export const addStudentToClass = async (
    classId,
    studentId
) => {
    try {
        const classes = await getClasses();

        const index = classes.findIndex(
            (item) =>
                String(item.id) ===
                String(classId)
        );

        if (index === -1) {
            throw new Error(
                "Không tìm thấy lớp"
            );
        }

        const classItem = classes[index];

        const studentIds =
            Array.isArray(
                classItem.studentIds
            )
                ? [...classItem.studentIds]
                : [];

        if (
            !studentIds.some(
                (id) =>
                    String(id) ===
                    String(studentId)
            )
        ) {
            studentIds.push(studentId);
        }

        classes[index] = normalizeClass({
            ...classItem,
            studentIds,
            totalStudent:
                studentIds.length,
            updatedAt:
                new Date().toISOString(),
        });

        await saveClasses(classes);

        return classes[index];
    } catch (error) {
        console.log(
            "ADD STUDENT TO CLASS ERROR:",
            error
        );

        throw error;
    }
};

/* =========================================================
   REMOVE STUDENT FROM CLASS
========================================================= */

export const removeStudentFromClass = async (
    classId,
    studentId
) => {
    try {
        const classes = await getClasses();

        const index = classes.findIndex(
            (item) =>
                String(item.id) ===
                String(classId)
        );

        if (index === -1) {
            return null;
        }

        const classItem = classes[index];

        const studentIds =
            Array.isArray(
                classItem.studentIds
            )
                ? classItem.studentIds.filter(
                      (id) =>
                          String(id) !==
                          String(studentId)
                  )
                : [];

        classes[index] = normalizeClass({
            ...classItem,
            studentIds,
            totalStudent:
                studentIds.length,
            updatedAt:
                new Date().toISOString(),
        });

        await saveClasses(classes);

        return classes[index];
    } catch (error) {
        console.log(
            "REMOVE STUDENT FROM CLASS ERROR:",
            error
        );

        throw error;
    }
};

/* =========================================================
   COUNT
========================================================= */

export const countClasses = async () => {
    const classes = await getClasses();

    return classes.length;
};

/* =========================================================
   SORT
========================================================= */

export const sortClasses = async (
    sortBy = "className"
) => {
    const classes = await getClasses();

    return [...classes].sort((a, b) =>
        String(a?.[sortBy] || "").localeCompare(
            String(b?.[sortBy] || ""),
            "vi"
        )
    );
};

/* =========================================================
   CLEAR
========================================================= */

export const clearClasses = async () => {
    try {
        await AsyncStorage.removeItem(
            CLASSES_KEY
        );

        return true;
    } catch (error) {
        console.log(
            "CLEAR CLASSES ERROR:",
            error
        );

        return false;
    }
};

/* =========================================================
   OPTIONS
========================================================= */

export const getClassOptions = async () => {
    const classes = await getClasses();

    return classes.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.classCode} - ${item.className}`,
        classCode: item.classCode,
        className: item.className,
        facultyId: item.facultyId,
        faculty: item.faculty,
        majorId: item.majorId,
        major: item.major,
        teacherId: item.teacherId,
        teacherCode: item.teacherCode,
        status: item.status,
    }));
};

export const getClassByTeacher = async (
    teacherId
) => {
    return getClassesByTeacher(
        teacherId
    );
};

export {
    CLASSES_KEY,
    normalizeClass,
};