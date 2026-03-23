import {
  world,
  system,
} from "@minecraft/server";

function getOrCreateObjective(name) {
  const objective = world.scoreboard.getObjective(name);
  if ( objective === undefined) {
    return world.scoreboard.addObjective(name, name);
  }
  return objective;
}

function getEntityName(entity) {
  let name;
  try {
    name = entity.nameTag;
  }
  catch (err) {

  }

  if (name === undefined) {
    name = entity.typeId.split(":")[1];
  }
  return name;
}

world.afterEvents.entityDie.subscribe((
  { deadEntity, damageSource }
) => {
  const {damagingEntity} = damageSource;
  if (damagingEntity != undefined && damagingEntity.typeId === "minecraft:player") {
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

world.afterEvents.entityHitEntity.subscribe((event => {
  const {damagingEntity, hitEntity} = event;
  const component = hitEntity.getComponent("is_tamed");
  if (!component) return;

  world.sendMessage(`${getEntityName(damagingEntity)} hit someone's pet ${getEntityName(hitEntity)}!` 
    + `\nThis action will have consequences.`);
  const location = damagingEntity.location;
  location.y = 500;
  // damagingEntity.teleport(location);
  // damagingEntity.setOnFire(10);
  damagingEntity.applyKnockback({x: 0, z: 10}, 10);
}))

world.afterEvents.explosion.subscribe((event) => {
  const {dimension, source} = event;
  const location = event.getImpactedBlocks()[0].location;
  const name = getEntityName(source);
  world.sendMessage(`Big ${name} explosion reported at ${location.x}, ${location.y}, ${location.z}!`
    + `\nAffected: ${dimension.getPlayers().map(p => getEntityName(p)).join(", ")}`);
})
