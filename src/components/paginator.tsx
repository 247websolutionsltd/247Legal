import { Colors } from "@/constants/theme";
import { View } from "react-native";

/** Row of short rules; the current one is long and solid white. */
export default function Paginator({ count, currentIndex }: { count: number; currentIndex: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 3,
            width: currentIndex === i ? 32 : 14,
            marginRight: 6,
            backgroundColor: currentIndex === i ? Colors.white : Colors.onBlackLine,
          }}
        />
      ))}
    </View>
  );
}
