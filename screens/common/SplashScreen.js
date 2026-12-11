/**
 * ============================================================
 * SplashScreen.js
 * ------------------------------------------------------------
 * Màn hình khởi động ứng dụng
 *
 * Luồng:
 *
 * Splash
 *   ↓
 * AppNavigator
 *   ↓
 * Kiểm tra đăng nhập
 *   ├── Chưa đăng nhập → Login
 *   ├── Sinh viên      → Student
 *   └── Giảng viên     → Teacher
 *
 * ============================================================
 */

import React, { useEffect } from "react";

import {
    View,
    Text,
    StyleSheet,
    Image
} from "react-native";


export default function SplashScreen({
    navigation
}) {

    useEffect(() => {

        const timer = setTimeout(() => {

            // Chuyển sang AppNavigator
            navigation.replace("App");

        }, 2000);


        return () => {

            clearTimeout(timer);

        };

    }, [navigation]);


    return (

        <View style={styles.container}>

            {/* ==================================================
                LOGO
            ================================================== */}

            <Image
                source={{
                    uri: "https://upload.wikimedia.org/wikipedia/vi/4/4c/LHU_logo.png"
                }}

                style={styles.logo}
            />


            {/* ==================================================
                TÊN TRƯỜNG
            ================================================== */}

            <Text style={styles.school}>
                LẠC HỒNG UNIVERSITY
            </Text>


            {/* ==================================================
                TÊN ĐỀ TÀI
            ================================================== */}

            <Text style={styles.title}>
                Adaptive Learning Path
            </Text>


            <Text style={styles.subTitle}>
                Lộ trình học tập thích ứng theo năng lực
            </Text>


            {/* ==================================================
                TRẠNG THÁI
            ================================================== */}

            <Text style={styles.loading}>
                Đang khởi động...
            </Text>

        </View>

    );

}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        backgroundColor: "#FFFFFF",

        padding: 20

    },


    logo: {

        width: 140,

        height: 140,

        resizeMode: "contain",

        marginBottom: 25

    },


    school: {

        fontSize: 24,

        fontWeight: "bold",

        color: "#005BAC",

        textAlign: "center"

    },


    title: {

        fontSize: 23,

        fontWeight: "700",

        color: "#222222",

        marginTop: 20,

        textAlign: "center"

    },


    subTitle: {

        fontSize: 15,

        color: "#666666",

        marginTop: 10,

        textAlign: "center"

    },


    loading: {

        marginTop: 40,

        fontSize: 15,

        color: "#888888"

    }

});