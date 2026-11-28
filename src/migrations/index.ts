import * as migration_20261112_000000_payload_security_upgrade from "./20261112_000000_payload_security_upgrade"
import * as migration_20261112_000001_s3_media_object_key from "./20261112_000001_s3_media_object_key"
import * as migration_20250104_222122_initial_collections from "./20250104_222122_initial_collections"
import * as migration_20250108_230907_club_members from "./20250108_230907_club_members"
import * as migration_20250121_010901_additional_fields from "./20250121_010901_additional_fields"
import * as migration_20250201_230502_resources from "./20250201_230502_resources"
import * as migration_20250202_202832_on_sidebar_attribute from "./20250202_202832_on_sidebar_attribute"
import * as migration_20250210_045754_question_description from "./20250210_045754_question_description"
import * as migration_20250215_015517_required_field from "./20250215_015517_required_field"
import * as migration_20250215_074406_referral_code from "./20250215_074406_referral_code"
import * as migration_20250217_065250_referral_input from "./20250217_065250_referral_input"
import * as migration_20250217_081556_answers_not_required from "./20250217_081556_answers_not_required"
import * as migration_20250302_061329_verified_registation_field from "./20250302_061329_verified_registation_field"
import * as migration_20250921_173940_add_details_to_team_members from "./20250921_173940_add_details_to_team_members"
import * as migration_20260910_000000_supabase_auth_registrations from "./20260910_000000_supabase_auth_registrations"
import * as migration_20260919_000000_registration_deadline from "./20260919_000000_registration_deadline"
import * as migration_20260919_000001_registration_email from "./20260919_000001_registration_email"
import * as migration_20260919_151638_add_is_current_to_teams from "./20260919_151638_add_is_current_to_teams"
import * as migration_20260920_000000_event_points from "./20260920_000000_event_points"
import * as migration_20261112_000000_event_checkin_config from "./20261112_000000_event_checkin_config"
import * as migration_20261117_000000_add_past_ribbon_tag from "./20261117_000000_add_past_ribbon_tag"
import * as migration_20261128_000000_media_card_size from "./20261128_000000_media_card_size"

export const migrations = [
  {
    up: migration_20250104_222122_initial_collections.up,
    down: migration_20250104_222122_initial_collections.down,
    name: "20250104_222122_initial_collections",
  },
  {
    up: migration_20250108_230907_club_members.up,
    down: migration_20250108_230907_club_members.down,
    name: "20250108_230907_club_members",
  },
  {
    up: migration_20250121_010901_additional_fields.up,
    down: migration_20250121_010901_additional_fields.down,
    name: "20250121_010901_additional_fields",
  },
  {
    up: migration_20250201_230502_resources.up,
    down: migration_20250201_230502_resources.down,
    name: "20250201_230502_resources",
  },
  {
    up: migration_20250202_202832_on_sidebar_attribute.up,
    down: migration_20250202_202832_on_sidebar_attribute.down,
    name: "20250202_202832_on_sidebar_attribute",
  },
  {
    up: migration_20250210_045754_question_description.up,
    down: migration_20250210_045754_question_description.down,
    name: "20250210_045754_question_description",
  },
  {
    up: migration_20250215_015517_required_field.up,
    down: migration_20250215_015517_required_field.down,
    name: "20250215_015517_required_field",
  },
  {
    up: migration_20250215_074406_referral_code.up,
    down: migration_20250215_074406_referral_code.down,
    name: "20250215_074406_referral_code",
  },
  {
    up: migration_20250217_065250_referral_input.up,
    down: migration_20250217_065250_referral_input.down,
    name: "20250217_065250_referral_input",
  },
  {
    up: migration_20250217_081556_answers_not_required.up,
    down: migration_20250217_081556_answers_not_required.down,
    name: "20250217_081556_answers_not_required",
  },
  {
    up: migration_20250302_061329_verified_registation_field.up,
    down: migration_20250302_061329_verified_registation_field.down,
    name: "20250302_061329_verified_registation_field",
  },
  {
    up: migration_20250921_173940_add_details_to_team_members.up,
    down: migration_20250921_173940_add_details_to_team_members.down,
    name: "20250921_173940_add_details_to_team_members",
  },
  {
    up: migration_20260910_000000_supabase_auth_registrations.up,
    down: migration_20260910_000000_supabase_auth_registrations.down,
    name: "20260910_000000_supabase_auth_registrations",
  },
  {
    up: migration_20260919_000000_registration_deadline.up,
    down: migration_20260919_000000_registration_deadline.down,
    name: "20260919_000000_registration_deadline",
  },
  {
    up: migration_20260919_000001_registration_email.up,
    down: migration_20260919_000001_registration_email.down,
    name: "20260919_000001_registration_email",
  },
  {
    up: migration_20260919_151638_add_is_current_to_teams.up,
    down: migration_20260919_151638_add_is_current_to_teams.down,
    name: "20260919_151638_add_is_current_to_teams",
  },
  {
    up: migration_20260920_000000_event_points.up,
    down: migration_20260920_000000_event_points.down,
    name: "20260920_000000_event_points",
  },
  {
    up: migration_20261112_000000_payload_security_upgrade.up,
    down: migration_20261112_000000_payload_security_upgrade.down,
    name: "20261112_000000_payload_security_upgrade",
  },
  {
    up: migration_20261112_000001_s3_media_object_key.up,
    down: migration_20261112_000001_s3_media_object_key.down,
    name: "20261112_000001_s3_media_object_key",
  },
  {
    up: migration_20261112_000000_event_checkin_config.up,
    down: migration_20261112_000000_event_checkin_config.down,
    name: "20261112_000000_event_checkin_config",
  },
  {
    up: migration_20261117_000000_add_past_ribbon_tag.up,
    down: migration_20261117_000000_add_past_ribbon_tag.down,
    name: "20261117_000000_add_past_ribbon_tag",
  },
  {
    up: migration_20261128_000000_media_card_size.up,
    down: migration_20261128_000000_media_card_size.down,
    name: "20261128_000000_media_card_size",
  },
]
