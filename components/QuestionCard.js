/**
 * ===================================================
 * Hiển thị một câu hỏi
 * ===================================================
 */

import React from "react";

import {

View,

Text,

StyleSheet,

TouchableOpacity

} from "react-native";

const QuestionCard=({

question,

options,

selected,

onSelect

})=>{

return(

<View style={styles.card}>

<Text style={styles.question}>

{question}

</Text>

{

options.map((item,index)=>(

<TouchableOpacity

key={index}

style={[

styles.option,

selected===index&&styles.selected

]}

onPress={()=>onSelect(index)}

>

<Text>

{item}

</Text>

</TouchableOpacity>

))

}

</View>

);

};

const styles=StyleSheet.create({

card:{

backgroundColor:"#fff",

margin:15,

padding:20,

borderRadius:15,

elevation:4

},

question:{

fontSize:18,

fontWeight:"bold",

marginBottom:15

},

option:{

padding:15,

marginVertical:5,

borderWidth:1,

borderRadius:10,

borderColor:"#ddd"

},

selected:{

backgroundColor:"#BBDEFB"

}

});

export default QuestionCard;