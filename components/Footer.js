/**
 * ============================================================
 * Footer Component
 * ------------------------------------------------------------
 * Hiển thị cuối màn hình
 * ============================================================
 */

import React from "react";

import {

    View,

    Text,

    StyleSheet

} from "react-native";

import {

    COLORS,

    FONT,

    SPACING

} from "../utils/theme";
const Footer = ({

    text = "© 2026 Adaptive Learning System",

    version = "Version 1.0.0"

}) => {

    return (

        <View style={styles.container}>

            <Text style={styles.text}>

                {text}

            </Text>

            <Text style={styles.version}>

                {version}

            </Text>

        </View>

    );

};
const styles = StyleSheet.create({

    container:{

        alignItems:"center",

        justifyContent:"center",

        paddingVertical:SPACING.md,

        borderTopWidth:1,

        borderColor:"#E0E0E0",

        backgroundColor:COLORS.white

    },

    text:{

        color:"#666",

        fontSize:FONT.small

    },

    version:{

        color:"#999",

        fontSize:12,

        marginTop:4

    }

});
export default Footer;