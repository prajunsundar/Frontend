import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function UserButton({label,onPress}:any) {
  return (
    <>
      <View style={styles.main}>
        <Pressable style={styles.button} onPress={onPress}>
          <Text style={styles.text}>{label}</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  main: {
    backgroundColor: '#000000',
    marginHorizontal:40,
    borderRadius: 50,
    paddingVertical:10,
    marginVertical: 10,
  },

  button: {
     
    alignItems: 'center',
  },
  text: {
    color: '#ffff',
    textAlign: 'center',
    paddingVertical: 15,
    fontWeight: 'bold',
    fontSize: 18,
  },
});
