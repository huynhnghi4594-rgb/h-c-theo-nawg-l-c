/**
 * ============================================================
 * Sidebar Component
 * ------------------------------------------------------------
 * Thanh menu dùng cho Teacher & Super Admin
 * ============================================================
 */

import React from "react";

import {

    View,

    Text,

    TouchableOpacity,

    StyleSheet,

    ScrollView

} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import {

    COLORS,

    FONT,

    SPACING

} from "../utils/theme";
const Sidebar = ({

    menus = [],

    active = "",

    onSelect

}) => {

    return (

        <View style={styles.container}>

            <ScrollView

                showsVerticalScrollIndicator={false}

            >

                {

                    menus.map(item => (

                        <TouchableOpacity

                            key={item.key}

                            style={[

                                styles.item,

                                active === item.key &&

                                styles.activeItem

                            ]}

                            onPress={()=>

                                onSelect(item)

                            }

                        >

                            <Ionicons

                                name={item.icon}

                                size={22}

                                color={

                                    active===item.key

                                    ? COLORS.primary

                                    : "#666"

                                }

                            />

                            <Text

                                style={[

                                    styles.text,

                                    active===item.key &&

                                    styles.activeText

                                ]}

                            >

                                {item.title}

                            </Text>

                        </TouchableOpacity>

                    ))

                }

            </ScrollView>

        </View>

    );

};
const styles = StyleSheet.create({

    container:{

        width:250,

        backgroundColor:"#FFFFFF",

        flex:1,

        borderRightWidth:1,

        borderColor:"#EEEEEE"

    },

    item:{

        flexDirection:"row",

        alignItems:"center",

        paddingVertical:15,

        paddingHorizontal:20

    },

    activeItem:{

        backgroundColor:"#E3F2FD"

    },

    text:{

        marginLeft:15,

        fontSize:FONT.normal,

        color:"#666"

    },

    activeText:{

        color:COLORS.primary,

        fontWeight:"bold"

    }

});
export default Sidebar;