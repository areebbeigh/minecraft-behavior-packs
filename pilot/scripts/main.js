import {
  world,
  system,
  ScoreboardIdentity
} from "@minecraft/server";

function getOrCreateObjective(name) {
  const objective = world.scoreboard.getObjective(name);
  if ( objective === undefined) {
    return world.scoreboard.addObjective(name, name);
  }
  return objective;
}

world.afterEvents.entityDie.subscribe((
  { deadEntity, damageSource }
) => {
  const {damagingEntity} = damageSource;
  if (damagingEntity.typeId === "minecraft:player") {
    let message;
    const entity_type = deadEntity.typeId.split(":")[1];
    const objective_name = `${entity_type} kill counter`
    const objective = getOrCreateObjective(objective_name);
    if (!damagingEntity.scoreboardIdentity)
      objective.setScore(damagingEntity, 0);
    console.log(`test: ${damagingEntity.scoreboardIdentity}`);
    objective.addScore(damagingEntity.scoreboardIdentity, 1);
    const score = objective.getScore(damagingEntity.scoreboardIdentity);

    if (deadEntity.nameTag) {
      message = `${damagingEntity.nameTag} slayed ${deadEntity.nameTag} | ${objective_name}: ${score}`;
    } else {
      message = `${damagingEntity.nameTag} slayed a ${entity_type}! | ${objective_name}: ${score}`;
    }
    world.sendMessage(message);

  }
})
