import { StyleSheet } from "react-native";
import { typography } from "@/theme/typography";

/** Shared surface for the Step 2 height / weight / activity cards. */
export const measureCardStyles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.14)",
    backgroundColor: "#111A25",
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(56, 189, 248, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  headerTitle: {
    ...typography.overline,
    fontSize: 11,
    color: "#E2E8F0",
  },
});
