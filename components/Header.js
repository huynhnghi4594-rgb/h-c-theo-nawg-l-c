/**
 * ============================================================
 * Header Component
 * Dùng chung cho toàn bộ hệ thống
 * ============================================================
 */

import React from "react";

import {

    View,

    Text,

    StyleSheet,

    TouchableOpacity

} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import {

    COLORS,

    FONT,

    SPACING

} from "../utils/theme";
const Header = ({

    title,

    subtitle = "",

    showBack = false,

    onBack,

    rightIcon = null,

    onRightPress

}) => {

    return (

        <View style={styles.container}>

            <View style={styles.leftContainer}>

                {

                    showBack && (

                        <TouchableOpacity

                            onPress={onBack}

                            style={styles.backButton}

                        >

                            <Ionicons

                                name="arrow-back"

                                size={24}

                                color={COLORS.white}

                            />

                        </TouchableOpacity>

                    )

                }

                <View>

                    <Text style={styles.title}>

                        {title}

                    </Text>

                    {

                        subtitle !== "" && (

                            <Text style={styles.subtitle}>

                                {subtitle}

                            </Text>

                        )

                    }

                </View>

            </View>
                        {

                rightIcon && (

                    <TouchableOpacity

                        onPress={onRightPress}

                    >

                        <Ionicons

                            name={rightIcon}

                            size={24}

                            color={COLORS.white}

                        />

                    </TouchableOpacity>

                )

            }

        </View>

    );

};
const styles = StyleSheet.create({

    container:{

        backgroundColor:COLORS.primary,

        paddingHorizontal:SPACING.lg,

        paddingVertical:SPACING.lg,

        flexDirection:"row",

        justifyContent:"space-between",

        alignItems:"center",

        elevation:5

    },

    leftContainer:{

        flexDirection:"row",

        alignItems:"center"

    },

    backButton:{

        marginRight:15

    },

    title:{

        color:COLORS.white,

        fontSize:FONT.title,

        fontWeight:"bold"

    },

    subtitle:{

        color:"#EEEEEE",

        marginTop:2,

        fontSize:FONT.small

    }

});
export default Header;