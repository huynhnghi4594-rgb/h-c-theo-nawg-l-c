/**
 * ============================================================
 * StatisticCard Component
 * ------------------------------------------------------------
 * Hiển thị thống kê Dashboard
 * ============================================================
 */

import React from "react";

import {

    View,

    Text,

    StyleSheet

} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import {

    COLORS,

    FONT,

    SPACING

} from "../utils/theme";
const StatisticCard = ({

    title,

    value,

    icon,

    color = COLORS.primary

}) => {

    return (

        <View style={styles.container}>

            <View style={styles.iconContainer}>

                <Ionicons

                    name={icon}

                    size={28}

                    color={color}

                />

            </View>

            <View style={styles.content}>

                <Text style={styles.value}>

                    {value}

                </Text>

                <Text style={styles.title}>

                    {title}

                </Text>

            </View>

        </View>

    );

};
const styles = StyleSheet.create({

    container:{

        flexDirection:"row",

        alignItems:"center",

        backgroundColor:"#FFFFFF",

        borderRadius:15,

        padding:SPACING.md,

        marginVertical:8,

        elevation:3

    },

    iconContainer:{

        width:55,

        height:55,

        borderRadius:30,

        justifyContent:"center",

        alignItems:"center",

        backgroundColor:"#F5F5F5"

    },

    content:{

        marginLeft:15,

        flex:1

    },

    value:{

        fontSize:24,

        fontWeight:"bold",

        color:"#333"

    },

    title:{

        fontSize:FONT.normal,

        color:"#777",

        marginTop:3

    }

});
export default StatisticCard;